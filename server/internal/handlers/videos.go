package handlers

import (
	"context"
	"log"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/services"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// VideosHandler handles requests related to videos
type VideosHandler struct {
	youtubeService       services.YouTubeServiceInterface
	videoRepo            *repository.VideoRepository
	userRepo             *repository.UserRepository
	moderatedCommentRepo *repository.CommentRepository
	spamDetector         *utils.SpamDetector
	commentsHelper       *utils.CommentsHelper
}

// NewVideosHandler creates a new VideosHandler
func NewVideosHandler(youtubeService services.YouTubeServiceInterface, videoRepo *repository.VideoRepository, userRepo *repository.UserRepository, moderatedCommentRepo *repository.CommentRepository, spamDetector *utils.SpamDetector) *VideosHandler {
	commentsHelper := utils.NewCommentsHelper(youtubeService, userRepo, moderatedCommentRepo, spamDetector)

	return &VideosHandler{
		youtubeService:       youtubeService,
		videoRepo:            videoRepo,
		userRepo:             userRepo,
		moderatedCommentRepo: moderatedCommentRepo,
		spamDetector:         spamDetector,
		commentsHelper:       commentsHelper,
	}
}

// GetVideos retrieves a list of videos from the user's YouTube channel
func (h *VideosHandler) GetVideos(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse pagination parameters
	pageToken := c.Query("pageToken")
	maxResultsStr := c.DefaultQuery("maxResults", "50")
	maxResults, err := strconv.ParseInt(maxResultsStr, 10, 64)
	if err != nil || maxResults <= 0 || maxResults > 50 {
		maxResults = 50 // Default value
	}

	// Get videos
	videosResponse, nextPageToken, err := h.youtubeService.GetVideos(c.Request.Context(), user.TokenJSON, pageToken, maxResults)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Return videos with pagination metadata
	meta := map[string]interface{}{
		"nextPageToken":  nextPageToken,
		"resultsPerPage": maxResults,
		"totalResults":   len(videosResponse.Items),
	}

	utils.SuccessResponseWithMeta(c, videosResponse.Items, meta)
}

// GetShorts retrieves a list of shorts from the user's YouTube channel
func (h *VideosHandler) GetShorts(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse pagination parameters
	pageToken := c.Query("pageToken")
	maxResultsStr := c.DefaultQuery("maxResults", "50")
	maxResults, err := strconv.ParseInt(maxResultsStr, 10, 64)
	if err != nil || maxResults <= 0 || maxResults > 50 {
		maxResults = 50 // Default value
	}

	// Get shorts
	shortsResponse, nextPageToken, err := h.youtubeService.GetShorts(c.Request.Context(), user.TokenJSON, pageToken, maxResults)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Return shorts with pagination metadata
	meta := map[string]interface{}{
		"nextPageToken":  nextPageToken,
		"resultsPerPage": maxResults,
		"totalResults":   len(shortsResponse.Items),
	}

	utils.SuccessResponseWithMeta(c, shortsResponse.Items, meta)
}

// GetVideoDetails retrieves detailed information for a specific video
func (h *VideosHandler) GetVideoDetails(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get video ID from URL parameter
	videoID := c.Param("id")
	if videoID == "" {
		utils.ValidationErrorResponse(c, "Video ID is required")
		return
	}

	// Get video details
	videoDetails, err := h.youtubeService.GetVideoDetails(c.Request.Context(), user.TokenJSON, videoID)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Save video details to database
	if h.videoRepo != nil && videoDetails != nil {
		// Parse the YouTube API response and create a video model
		publishedAt := utils.ParseYouTubeTime(videoDetails.Snippet.PublishedAt)

		// Extract thumbnail URL (use highest resolution available)
		var thumbnailURL string
		if videoDetails.Snippet.Thumbnails.Maxres != nil {
			thumbnailURL = videoDetails.Snippet.Thumbnails.Maxres.Url
		} else if videoDetails.Snippet.Thumbnails.High != nil {
			thumbnailURL = videoDetails.Snippet.Thumbnails.High.Url
		} else if videoDetails.Snippet.Thumbnails.Medium != nil {
			thumbnailURL = videoDetails.Snippet.Thumbnails.Medium.Url
		} else if videoDetails.Snippet.Thumbnails.Standard != nil {
			thumbnailURL = videoDetails.Snippet.Thumbnails.Standard.Url
		} else if videoDetails.Snippet.Thumbnails.Default != nil {
			thumbnailURL = videoDetails.Snippet.Thumbnails.Default.Url
		}

		// Create video model
		video := &models.Video{
			VideoID:       videoID,
			ChannelID:     videoDetails.Snippet.ChannelId,
			Title:         videoDetails.Snippet.Title,
			Description:   videoDetails.Snippet.Description,
			ThumbnailURL:  thumbnailURL,
			PublishedAt:   publishedAt,
			Duration:      videoDetails.ContentDetails.Duration,
			ViewCount:     videoDetails.Statistics.ViewCount,
			LikeCount:     videoDetails.Statistics.LikeCount,
			CommentCount:  videoDetails.Statistics.CommentCount,
			PrivacyStatus: videoDetails.Status.PrivacyStatus,
			CategoryID:    videoDetails.Snippet.CategoryId,
			Tags:          videoDetails.Snippet.Tags,
		}

		// Save channel owner (video creator) to users table
		if h.userRepo != nil {
			channelID := videoDetails.Snippet.ChannelId
			channelTitle := videoDetails.Snippet.ChannelTitle

			// Fetch channel details to get the profile image
			profileImage := ""
			channelDetails, err := h.youtubeService.GetChannelByID(c.Request.Context(), user.TokenJSON, channelID)
			if err != nil {
				// Log error but continue with empty profile image
				log.Printf("Error fetching channel details for %s: %v\n", channelID, err)
			} else if channelDetails != nil && channelDetails.Snippet != nil && channelDetails.Snippet.Thumbnails != nil {
				// Get highest quality thumbnail available
				if channelDetails.Snippet.Thumbnails.High != nil {
					profileImage = channelDetails.Snippet.Thumbnails.High.Url
				} else if channelDetails.Snippet.Thumbnails.Medium != nil {
					profileImage = channelDetails.Snippet.Thumbnails.Medium.Url
				} else if channelDetails.Snippet.Thumbnails.Default != nil {
					profileImage = channelDetails.Snippet.Thumbnails.Default.Url
				}
			}

			// Save the channel owner as a user
			_, err = h.userRepo.SaveCommentAuthor(c.Request.Context(), channelID, channelTitle, profileImage)
			if err != nil {
				// Log the error but continue with the process
				log.Printf("Error saving channel owner %s to users table: %v\n", channelID, err)
			} else {
				log.Printf("Successfully saved/updated channel owner %s in users table", channelID)
			}
		}

		// Save to database (ignore errors to not block the process)
		err = h.videoRepo.CreateOrUpdate(c.Request.Context(), video)
		if err != nil {
			// Log error but don't return it to the client
			log.Printf("Error saving video %s to database: %v\n", videoID, err)
		} else {
			log.Printf("Successfully saved/updated video %s in database", videoID)
		}

		// Start a goroutine to fetch and save all comments for this video
		go func() {
			bgCtx := context.Background()
			h.commentsHelper.FetchAllComments(bgCtx, videoID, user.ID, user.TokenJSON, h.videoRepo)
		}()
	}

	utils.SuccessResponse(c, videoDetails)
}

// GetChannelStatistics retrieves statistics for the user's YouTube channel
func (h *VideosHandler) GetChannelStatistics(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get channel statistics
	channelStats, err := h.youtubeService.GetChannelStatistics(c.Request.Context(), user.TokenJSON)
	if err != nil {
		log.Println(err.Error())
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, channelStats)
}

// FetchAllVideosAndProcessComments retrieves all videos and enqueues them for comment processing
func (h *VideosHandler) FetchAllVideosAndProcessComments(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Start a goroutine to process all videos
	go func() {
		log.Println("Starting background task to fetch all videos and process comments")
		h.processAllUserVideos(context.Background(), user)
		log.Println("Completed background task for fetching videos and processing comments")
	}()

	// Return immediate success response
	utils.SuccessResponse(c, map[string]interface{}{
		"message": "Started processing all videos and comments in the background",
	})
}

// processAllUserVideos fetches all videos from a user and processes their comments
func (h *VideosHandler) processAllUserVideos(ctx context.Context, user *auth.User) {
	// Initialize variables for pagination
	pageToken := ""
	maxResults := int64(50) // Maximum allowed by the API
	processedVideos := 0

	for {
		// Get a page of videos
		videosResponse, nextPageToken, err := h.youtubeService.GetVideos(ctx, user.TokenJSON, pageToken, maxResults)
		if err != nil {
			log.Printf("Error fetching videos: %v", err)
			break
		}

		// Process each video in this page
		for _, video := range videosResponse.Items {
			videoID := video.Id

			// Save video to database
			if h.videoRepo != nil {
				// Parse the YouTube API response and create a video model
				publishedAt := utils.ParseYouTubeTime(video.Snippet.PublishedAt)

				// Extract thumbnail URL (use highest resolution available)
				var thumbnailURL string
				if video.Snippet.Thumbnails.Maxres != nil {
					thumbnailURL = video.Snippet.Thumbnails.Maxres.Url
				} else if video.Snippet.Thumbnails.High != nil {
					thumbnailURL = video.Snippet.Thumbnails.High.Url
				} else if video.Snippet.Thumbnails.Medium != nil {
					thumbnailURL = video.Snippet.Thumbnails.Medium.Url
				} else if video.Snippet.Thumbnails.Standard != nil {
					thumbnailURL = video.Snippet.Thumbnails.Standard.Url
				} else if video.Snippet.Thumbnails.Default != nil {
					thumbnailURL = video.Snippet.Thumbnails.Default.Url
				}

				videoModel := &models.Video{
					VideoID:       videoID,
					ChannelID:     video.Snippet.ChannelId,
					Title:         video.Snippet.Title,
					Description:   video.Snippet.Description,
					ThumbnailURL:  thumbnailURL,
					PublishedAt:   publishedAt,
					Duration:      video.ContentDetails.Duration,
					ViewCount:     video.Statistics.ViewCount,
					LikeCount:     video.Statistics.LikeCount,
					CommentCount:  video.Statistics.CommentCount,
					PrivacyStatus: video.Status.PrivacyStatus,
					CategoryID:    video.Snippet.CategoryId,
					Tags:          video.Snippet.Tags,
				}

				// Save to database
				err := h.videoRepo.CreateOrUpdate(ctx, videoModel)
				if err != nil {
					log.Printf("Error saving video %s to database: %v", videoID, err)
				} else {
					log.Printf("Saved video %s to database", videoID)
				}
			}

			// Enqueue the video for comment processing
			h.commentsHelper.EnqueueVideoForProcessing(videoID, user.ID, user.TokenJSON, h.videoRepo)
			processedVideos++
		}

		// Check if there are more pages
		if nextPageToken == "" || len(videosResponse.Items) == 0 {
			break
		}

		pageToken = nextPageToken

		// Small delay to avoid rate limiting
		time.Sleep(500 * time.Millisecond)
	}

	log.Printf("Enqueued %d videos for comment processing", processedVideos)
}

// GetCommentsHelper returns the CommentsHelper instance
func (h *VideosHandler) GetCommentsHelper() *utils.CommentsHelper {
	return h.commentsHelper
}

// GetVideosByChannel retrieves videos filtered by channel ID
func (h *VideosHandler) GetVideosByChannel(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get channel ID from query parameter
	channelID := c.Query("channel_id")

	// Get videos from database filtered by channel ID
	query := `
		SELECT v.video_id, v.title, v.thumbnail_url 
		FROM videos v
		WHERE ($1 = '' OR v.channel_id = $1)
		ORDER BY v.published_at DESC
		LIMIT 100
	`

	rows, err := h.videoRepo.GetDB().QueryContext(c.Request.Context(), query, channelID)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}
	defer rows.Close()

	videos := []map[string]string{}
	for rows.Next() {
		var id, title, thumbnail string
		if err := rows.Scan(&id, &title, &thumbnail); err != nil {
			utils.ServerErrorResponse(c, err)
			return
		}
		videos = append(videos, map[string]string{
			"id":        id,
			"title":     title,
			"thumbnail": thumbnail,
		})
	}

	if err = rows.Err(); err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, videos)
}
