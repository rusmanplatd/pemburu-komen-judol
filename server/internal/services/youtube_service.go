package services

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"os"

	"golang.org/x/oauth2"
	"google.golang.org/api/option"
	"google.golang.org/api/youtube/v3"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
)

// YouTubeServiceInterface defines the contract for YouTube service operations
type YouTubeServiceInterface interface {
	GetVideos(ctx context.Context, tokenJSON string, pageToken string, maxResults int64) (*youtube.VideoListResponse, string, error)
	GetShorts(ctx context.Context, tokenJSON string, pageToken string, maxResults int64) (*youtube.VideoListResponse, string, error)
	GetVideoDetails(ctx context.Context, tokenJSON string, videoID string) (*youtube.Video, error)
	GetComments(ctx context.Context, tokenJSON string, videoID string, pageToken string, maxResults int64) (*youtube.CommentThreadListResponse, error)
	GetCommentReplies(ctx context.Context, tokenJSON string, parentId string, pageToken string, maxResults int64) (*youtube.CommentListResponse, error)
	AddComment(ctx context.Context, tokenJSON string, videoID string, text string) (*youtube.CommentThread, error)
	UpdateComment(ctx context.Context, tokenJSON string, commentID string, text string) (*youtube.Comment, error)
	DeleteComment(ctx context.Context, tokenJSON string, commentID string) error
	ReplyToComment(ctx context.Context, tokenJSON string, parentID string, text string) (*youtube.Comment, error)
	ReportComment(ctx context.Context, tokenJSON string, commentID string) error
	ModerateComment(ctx context.Context, tokenJSON string, commentID []string, is_rejected bool) error
	// GetChannelStatistics(ctx context.Context, tokenJSON string) (*youtube.ChannelStatistics, error)
	GetChannelStatistics(ctx context.Context, tokenJSON string) (*models.ChannelStats, error)
	GetChannelByID(ctx context.Context, tokenJSON string, channelID string) (*youtube.Channel, error)
	// Add any future methods that may be needed
}

// YouTubeService handles interactions with the YouTube API
type YouTubeService struct{}

// NewYouTubeService creates a new YouTubeService
func NewYouTubeService() *YouTubeService {
	return &YouTubeService{}
}

// getYouTubeClient creates a YouTube client from a token JSON string
func (s *YouTubeService) getYouTubeClient(ctx context.Context, tokenJSON string) (*youtube.Service, error) {
	if tokenJSON == "" {
		return nil, errors.New("empty token JSON provided")
	}

	// Parse the token from JSON
	token, err := auth.TokenFromJSON(tokenJSON)
	if err != nil {
		log.Printf("Error parsing token JSON: %v", err)
		return nil, err
	}

	// Check if token is expired
	if auth.IsTokenExpired(token) {
		log.Printf("Token is expired, refresh required")
		return nil, errors.New("token is expired")
	}

	// Create OAuth2 HTTP client
	oauth2Client := oauth2.NewClient(ctx, oauth2.StaticTokenSource(token))

	// Create YouTube service
	service, err := youtube.NewService(ctx, option.WithHTTPClient(oauth2Client))
	if err != nil {
		log.Printf("Error creating YouTube service: %v", err)
		return nil, err
	}

	return service, nil
}

// GetVideos retrieves videos from the user's YouTube channel
func (s *YouTubeService) GetVideos(ctx context.Context, tokenJSON string, pageToken string, maxResults int64) (*youtube.VideoListResponse, string, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, "", err
	}

	// Get user's channels
	channelsResponse, err := service.Channels.
		List([]string{"contentDetails"}).
		Mine(true).
		Do()
	if err != nil {
		return nil, "", err
	}

	if len(channelsResponse.Items) == 0 {
		return nil, "", errors.New("user has no YouTube channels")
	}

	// Save to JSON file
	// if err := saveToFile(channelsResponse, fmt.Sprintf("channelsResponse-%s.json", time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save channelsResponse: %v", err)
	// }

	// Get uploads playlist ID
	uploadsPlaylistID := channelsResponse.Items[0].
		ContentDetails.
		RelatedPlaylists.
		Uploads

	// Get playlist items (videos)
	playlistCall := service.PlaylistItems.
		List([]string{"snippet", "contentDetails"}).
		PlaylistId(uploadsPlaylistID).
		MaxResults(maxResults)

	if pageToken != "" {
		playlistCall = playlistCall.PageToken(pageToken)
	}

	playlistResponse, err := playlistCall.Do()
	if err != nil {
		return nil, "", err
	}
	// Save to JSON file
	// if err := saveToFile(playlistResponse, fmt.Sprintf("playlistResponse-%s.json", time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save playlistResponse: %v", err)
	// }

	// Extract video IDs
	var videoIDs []string
	for _, item := range playlistResponse.Items {
		videoIDs = append(videoIDs, item.ContentDetails.VideoId)
	}

	if len(videoIDs) == 0 {
		// Return empty response if no videos found
		return &youtube.VideoListResponse{Items: []*youtube.Video{}}, playlistResponse.NextPageToken, nil
	}

	// Get detailed video information
	videosResponse, err := service.Videos.
		List([]string{
			"snippet", "contentDetails", "statistics", "status", "player",
		}).
		Id(videoIDs...).
		Do()
	if err != nil {
		return nil, "", err
	}
	// Save to JSON file
	// if err := saveToFile(videosResponse, fmt.Sprintf("videosResponse-%s.json", time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save videosResponse: %v", err)
	// }

	return videosResponse, playlistResponse.NextPageToken, nil
}

// GetShorts retrieves shorts from the user's YouTube channel
func (s *YouTubeService) GetShorts(ctx context.Context, tokenJSON string, pageToken string, maxResults int64) (*youtube.VideoListResponse, string, error) {
	// Get all videos first
	videosResponse, nextPageToken, err := s.GetVideos(ctx, tokenJSON, pageToken, maxResults*2) // Request more to account for filtering
	if err != nil {
		return nil, "", err
	}

	// Filter shorts (vertical videos with duration < 60 seconds)
	var shorts []*youtube.Video
	for _, video := range videosResponse.Items {
		duration, err := parseISO8601Duration(video.ContentDetails.Duration)
		if err != nil {
			log.Printf("Error parsing duration %s: %v", video.ContentDetails.Duration, err)
			continue
		}

		// Check if it's a vertical video (shorts typically have #Shorts in title or description)
		isShort := duration <= 60 && (containsShortTag(video.Snippet.Title) ||
			containsShortTag(video.Snippet.Description) ||
			video.Snippet.CategoryId == "22") // Short form content category

		if isShort {
			shorts = append(shorts, video)
			// Break if we have enough shorts
			if int64(len(shorts)) >= maxResults {
				break
			}
		}
	}

	// Create a new response with only shorts
	shortsResponse := &youtube.VideoListResponse{
		Items:         shorts,
		NextPageToken: nextPageToken,
	}
	// Save to JSON file
	// if err := saveToFile(shortsResponse, fmt.Sprintf("shortsResponse-%s.json", time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save shortsResponse: %v", err)
	// }

	return shortsResponse, nextPageToken, nil
}

// GetVideoDetails retrieves detailed information for a specific video
func (s *YouTubeService) GetVideoDetails(ctx context.Context, tokenJSON string, videoID string) (*youtube.Video, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Get video details
	response, err := service.Videos.List([]string{
		"snippet", "contentDetails", "statistics", "status", "player", "topicDetails",
	}).Id(videoID).Do()
	if err != nil {
		return nil, err
	}

	if len(response.Items) == 0 {
		return nil, errors.New("video not found")
	}

	// Save to JSON file
	// if err := saveToFile(response, fmt.Sprintf("GetVideoDetails-%s-%s.json", videoID, time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save GetVideoDetails: %v", err)
	// }

	return response.Items[0], nil
}

// GetChannelStatistics retrieves statistics for the user's YouTube channel
func (s *YouTubeService) GetChannelStatistics(ctx context.Context, tokenJSON string) (*models.ChannelStats, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Get user's channel
	channelsResponse, err := service.Channels.
		List([]string{
			"snippet", "statistics", "contentDetails", "brandingSettings",
		}).
		Mine(true).
		Do()

	if err != nil {
		return nil, err
	}

	if len(channelsResponse.Items) == 0 {
		return nil, errors.New("user has no YouTube channels")
	}
	// Save to JSON file
	// if err := saveToFile(channelsResponse, fmt.Sprintf("GetChannelStatistics-%s.json", time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save GetChannelStatistics: %v", err)
	// }
	channel := channelsResponse.Items[0]

	// Get recent analytics data
	stats := &models.ChannelStats{
		ID:              channel.Id,
		Title:           channel.Snippet.Title,
		Description:     channel.Snippet.Description,
		CustomURL:       channel.Snippet.CustomUrl,
		PublishedAt:     channel.Snippet.PublishedAt,
		ThumbnailURL:    channel.Snippet.Thumbnails.High.Url,
		ViewCount:       channel.Statistics.ViewCount,
		SubscriberCount: channel.Statistics.SubscriberCount,
		VideoCount:      channel.Statistics.VideoCount,
		Country:         channel.Snippet.Country,
	}

	return stats, nil
}

// GetComments retrieves comments for a video
func (s *YouTubeService) GetComments(ctx context.Context, tokenJSON string, videoID string, pageToken string, maxResults int64) (*youtube.CommentThreadListResponse, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Build the comment thread request
	commentCall := service.CommentThreads.
		List([]string{"snippet", "replies"}).
		// AllThreadsRelatedToChannelId("").
		VideoId(videoID).
		// ChannelId("").
		MaxResults(maxResults).
		Order("time") // Can be "time" or "relevance"

	if pageToken != "" {
		commentCall = commentCall.PageToken(pageToken)
	}

	// Execute the request
	response, err := commentCall.Do()
	if err != nil {
		return nil, err
	}

	// Save to JSON file
	// if err := saveToFile(response, fmt.Sprintf("GetComments-%s-%s.json", videoID, time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save GetComments: %v", err)
	// }

	return response, nil
}

// GetCommentReplies retrieves replies for a specific comment
func (s *YouTubeService) GetCommentReplies(ctx context.Context, tokenJSON string, parentId string, pageToken string, maxResults int64) (*youtube.CommentListResponse, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Build the comments list request
	commentsCall := service.Comments.
		List([]string{"snippet"}).
		ParentId(parentId).
		MaxResults(maxResults)

	if pageToken != "" {
		commentsCall = commentsCall.PageToken(pageToken)
	}

	// Execute the request
	response, err := commentsCall.Do()
	if err != nil {
		return nil, err
	}

	// Save to JSON file
	// if err := saveToFile(response, fmt.Sprintf("GetCommentReplies-%s-%s.json", parentId, time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save GetCommentReplies: %v", err)
	// }

	return response, nil
}

// AddComment adds a comment to a video
func (s *YouTubeService) AddComment(ctx context.Context, tokenJSON string, videoID string, text string) (*youtube.CommentThread, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Create a comment thread
	commentThread := &youtube.CommentThread{
		Snippet: &youtube.CommentThreadSnippet{
			VideoId: videoID,
			TopLevelComment: &youtube.Comment{
				Snippet: &youtube.CommentSnippet{
					TextOriginal: text,
				},
			},
		},
	}

	// Insert the comment
	response, err := service.CommentThreads.
		Insert([]string{"snippet"}, commentThread).
		Do()
	if err != nil {
		return nil, err
	}

	return response, nil
}

// UpdateComment updates an existing comment
func (s *YouTubeService) UpdateComment(ctx context.Context, tokenJSON string, commentID string, text string) (*youtube.Comment, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// First, get the comment to update
	comment, err := service.Comments.List([]string{"snippet"}).Id(commentID).Do()
	if err != nil {
		return nil, err
	}

	if len(comment.Items) == 0 {
		return nil, errors.New("comment not found")
	}

	// Update the comment text
	commentToUpdate := comment.Items[0]
	commentToUpdate.Snippet.TextOriginal = text

	// Update the comment
	response, err := service.Comments.Update([]string{"snippet"}, commentToUpdate).Do()
	if err != nil {
		return nil, err
	}

	return response, nil
}

// DeleteComment deletes a comment
func (s *YouTubeService) DeleteComment(ctx context.Context, tokenJSON string, commentID string) error {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return err
	}

	// Delete the comment
	err = service.Comments.Delete(commentID).Do()
	if err != nil {
		return err
	}

	return nil
}

// ReplyToComment adds a reply to a comment
func (s *YouTubeService) ReplyToComment(ctx context.Context, tokenJSON string, parentID string, text string) (*youtube.Comment, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Create a comment reply
	comment := &youtube.Comment{
		Snippet: &youtube.CommentSnippet{
			TextOriginal: text,
			ParentId:     parentID,
		},
	}

	// Insert the reply
	response, err := service.Comments.Insert([]string{"snippet"}, comment).Do()
	if err != nil {
		return nil, err
	}

	return response, nil
}

// ReportComment marks a comment as spam
func (s *YouTubeService) ReportComment(ctx context.Context, tokenJSON string, commentID string) error {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return err
	}

	// Mark the comment as spam
	err = service.Comments.MarkAsSpam([]string{commentID}).Do()
	if err != nil {
		return err
	}

	return nil
}

// ModerateComment sets the moderation status for a comment
func (s *YouTubeService) ModerateComment(ctx context.Context, tokenJSON string, commentID []string, is_rejected bool) error {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return err
	}

	if is_rejected {
		// Reject the comment (requires channel owner permissions)
		err = service.Comments.
			SetModerationStatus(commentID, "rejected").
			BanAuthor(true).
			Do()
	} else {
		// Approve the comment (requires channel owner permissions)
		err = service.Comments.
			SetModerationStatus(commentID, "published").
			Do()
	}

	if err != nil {
		return err
	}

	return nil
}

// Helper functions

// parseISO8601Duration parses an ISO8601 duration string into seconds
func parseISO8601Duration(duration string) (int, error) {
	var seconds, minutes, hours int

	// Simple parsing of PT#M#S format
	var currentValue int

	for i := 0; i < len(duration); i++ {
		char := duration[i]

		if char >= '0' && char <= '9' {
			currentValue = currentValue*10 + int(char-'0')
		} else if char == 'H' {
			hours = currentValue
			currentValue = 0
		} else if char == 'M' {
			minutes = currentValue
			currentValue = 0
		} else if char == 'S' {
			seconds = currentValue
		}
	}

	return hours*3600 + minutes*60 + seconds, nil
}

// containsShortTag checks if a string contains "#short" or "#shorts" hashtag
func containsShortTag(text string) bool {
	shortsTags := []string{"#short", "#shorts", "#Short", "#Shorts"}
	for _, tag := range shortsTags {
		if containsSubstring(text, tag) {
			return true
		}
	}
	return false
}

// containsSubstring checks if a string contains a substring
func containsSubstring(s, substr string) bool {
	return len(s) >= len(substr) && s[:len(substr)] == substr ||
		len(s) > len(substr) && containsSubstring(s[1:], substr)
}

// var _ YouTubeServiceInterface = (*YouTubeService)(nil)

// Save data to file
func saveToFile(data interface{}, filename string) error {
	// Create data directory if it doesn't exist
	if err := os.MkdirAll("youtube_data", 0755); err != nil {
		return fmt.Errorf("error creating directory: %v", err)
	}

	// Marshal data to JSON with indentation for readability
	jsonData, err := json.MarshalIndent(data, "", "  ")
	if err != nil {
		return fmt.Errorf("error marshaling to JSON: %v", err)
	}

	// Write to file
	filepath := fmt.Sprintf("youtube_data/%s", filename)
	if err := os.WriteFile(filepath, jsonData, 0644); err != nil {
		return fmt.Errorf("error writing to file: %v", err)
	}

	return nil
}

// GetChannelByID retrieves channel information by channel ID
func (s *YouTubeService) GetChannelByID(ctx context.Context, tokenJSON string, channelID string) (*youtube.Channel, error) {
	// Create YouTube client
	service, err := s.getYouTubeClient(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Get channel details
	channelsResponse, err := service.Channels.
		List([]string{
			"snippet", "statistics", "contentDetails", "brandingSettings",
		}).
		Id(channelID).
		Do()

	if err != nil {
		return nil, err
	}

	if len(channelsResponse.Items) == 0 {
		return nil, errors.New("channel not found")
	}

	// Save to JSON file
	// if err := saveToFile(channelsResponse, fmt.Sprintf("GetChannelByID-%s-%s.json", channelID, time.Now().Format("20060102_150405"))); err != nil {
	// 	log.Printf("Failed to save GetChannelByID: %v", err)
	// }

	return channelsResponse.Items[0], nil
}
