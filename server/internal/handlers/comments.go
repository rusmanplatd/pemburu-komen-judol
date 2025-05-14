package handlers

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"google.golang.org/api/youtube/v3"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/services"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// CommentsHandler handles requests related to video comments
type CommentsHandler struct {
	youtubeService services.YouTubeServiceInterface
	commentRepo    *repository.CommentRepository
	spamDetector   *utils.SpamDetector
	userRepo       *repository.UserRepository
	videoRepo      *repository.VideoRepository
}

// NewCommentsHandler creates a new CommentsHandler
func NewCommentsHandler(youtubeService services.YouTubeServiceInterface, moderatedCommentRepo *repository.CommentRepository, spamDetector *utils.SpamDetector, userRepo *repository.UserRepository, videoRepo *repository.VideoRepository) *CommentsHandler {
	return &CommentsHandler{
		youtubeService: youtubeService,
		commentRepo:    moderatedCommentRepo,
		spamDetector:   spamDetector,
		userRepo:       userRepo,
		videoRepo:      videoRepo,
	}
}

// GetComments retrieves comments for a specific video
func (h *CommentsHandler) GetComments(c *gin.Context) {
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

	// Parse pagination parameters
	pageToken := c.Query("pageToken")
	maxResultsStr := c.DefaultQuery("maxResults", "100")
	maxResults, err := strconv.ParseInt(maxResultsStr, 10, 64)
	if err != nil || maxResults <= 0 || maxResults > 100 {
		maxResults = 100 // Default value
	}

	// Get comments
	commentsResponse, err := h.youtubeService.GetComments(c.Request.Context(), user.TokenJSON, videoID, pageToken, maxResults)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Save the next page token to the database only for top-level comments (not for replies)
	// We can detect if this is a top-level comment request by checking if the request is for a video ID
	// and not a reply to a parent comment
	if videoID != "" && h.videoRepo != nil && commentsResponse.NextPageToken != "" {
		err := h.videoRepo.UpdateCommentsPageToken(c.Request.Context(), videoID, commentsResponse.NextPageToken)
		if err != nil {
			// Log the error but continue with the request
			log.Printf("Error saving comments page token for video %s: %v", videoID, err)
		} else {
			log.Printf("Saved comments page token %s for video %s", commentsResponse.NextPageToken, videoID)
		}
	}

	// Return comments with pagination metadata
	meta := map[string]interface{}{
		"nextPageToken":  commentsResponse.NextPageToken,
		"resultsPerPage": maxResults,
		"totalResults":   len(commentsResponse.Items),
	}

	utils.SuccessResponseWithMeta(c, commentsResponse.Items, meta)
}

// saveReplies saves a batch of reply comments to the database
func (h *CommentsHandler) saveReplies(ctx context.Context, replies []*youtube.Comment, videoID, userID string) {
	for _, reply := range replies {
		// Check if the reply is spam
		var isSpam bool
		var isStylizedText, isObfuscatedText, isBlacklistedWords bool

		if h.spamDetector != nil {
			reasons, detected := h.spamDetector.DetectSpam(ctx, reply.Snippet.TextDisplay, 0)
			isSpam = detected
			isStylizedText = reasons.IsStylizedText
			isObfuscatedText = reasons.IsObfuscatedText
			isBlacklistedWords = reasons.IsBlacklistedWords

			// If reply contains stylized text, add it to blacklisted words
			if isStylizedText {
				// Use system as creator since this is automatic
				err := h.spamDetector.AddStylizedTextToBlacklist(ctx, reply.Snippet.TextDisplay, userID)
				if err != nil {
					log.Printf("Error adding stylized text to blacklist: %v", err)
				}
			}
		}

		// Save the reply author to the users table
		if h.userRepo != nil && reply.Snippet.AuthorChannelId != nil {
			authorChannelID := reply.Snippet.AuthorChannelId.Value
			authorName := reply.Snippet.AuthorDisplayName
			authorProfileImageUrl := reply.Snippet.AuthorProfileImageUrl

			if authorChannelID != "" {
				// Store the author in the users table using the special function
				// that handles NULL email values properly
				_, err := h.userRepo.SaveCommentAuthor(
					ctx,
					authorChannelID,
					authorName,
					authorProfileImageUrl,
				)

				if err != nil {
					// Only log if it's not related to "no rows" which is expected
					if !strings.Contains(err.Error(), "no rows in result set") {
						log.Printf("Error storing reply author in users table: %v", err)
					}
				} else {
					log.Printf("Stored reply author in users table: %s (%s)", authorName, authorChannelID)
				}
			}
		}

		moderatedReply := &models.Comment{
			VideoChannelID:     reply.Snippet.ChannelId,
			VideoID:            videoID,
			AuthorName:         reply.Snippet.AuthorDisplayName,
			AuthorChannelID:    reply.Snippet.AuthorChannelId.Value,
			CommentID:          reply.Id,
			CommentText:        reply.Snippet.TextOriginal,
			CommentDisplay:     reply.Snippet.TextDisplay,
			ModerationStatus:   "pending", // Default status
			IsSpam:             isSpam,
			IsStylizedText:     isStylizedText,
			IsObfuscatedText:   isObfuscatedText,
			IsBlacklistedWords: isBlacklistedWords,
			PublishedAt:        utils.ParseYouTubeTime(reply.Snippet.PublishedAt),
		}

		// Save to database (ignore errors to not block the process)
		existingReply, err := h.commentRepo.GetByCommentID(ctx, reply.Id)
		if err != nil || existingReply == nil {
			// Comment doesn't exist yet, create it
			_, err = h.commentRepo.Create(ctx, moderatedReply)
			if err != nil {
				log.Printf("Error saving reply %s to database: %v", reply.Id, err)
			}
		}
	}
}

// fetchAllReplies fetches all replies for a comment thread
func (h *CommentsHandler) fetchAllReplies(ctx context.Context, parentId, videoID, userID, userTokenJSON string) {
	log.Printf("Fetching all replies for comment %s", parentId)

	pageToken := ""
	maxResults := int64(100) // Maximum allowed by the API

	for {
		// Get a page of replies using our service interface
		repliesResponse, err := h.youtubeService.GetCommentReplies(ctx, userTokenJSON, parentId, pageToken, maxResults)
		if err != nil {
			log.Printf("Error fetching replies for comment %s: %v", parentId, err)
			break
		}

		// Save the replies
		h.saveReplies(ctx, repliesResponse.Items, videoID, userID)

		// Check if there are more pages
		if repliesResponse.NextPageToken == "" {
			break
		}

		pageToken = repliesResponse.NextPageToken

		// Small delay to avoid rate limiting
		time.Sleep(500 * time.Millisecond)
	}

	log.Printf("Completed fetching all replies for comment %s", parentId)
}

// AddComment adds a new comment to a video
func (h *CommentsHandler) AddComment(c *gin.Context) {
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

	// Parse request body
	var request struct {
		Text string `json:"text" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Add comment
	commentThread, err := h.youtubeService.AddComment(c.Request.Context(), user.TokenJSON, videoID, request.Text)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, commentThread)
}

// UpdateComment updates an existing comment
func (h *CommentsHandler) UpdateComment(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Parse request body
	var request struct {
		Text string `json:"text" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Update comment
	updatedComment, err := h.youtubeService.UpdateComment(c.Request.Context(), user.TokenJSON, commentID, request.Text)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, updatedComment)
}

// DeleteComment deletes a comment
func (h *CommentsHandler) DeleteComment(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Delete comment
	err = h.youtubeService.DeleteComment(c.Request.Context(), user.TokenJSON, commentID)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, gin.H{"message": "Comment deleted successfully"})
}

// ReplyToComment adds a reply to a comment
func (h *CommentsHandler) ReplyToComment(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Parse request body
	var request struct {
		Text string `json:"text" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Reply to comment
	reply, err := h.youtubeService.ReplyToComment(c.Request.Context(), user.TokenJSON, commentID, request.Text)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, reply)
}

// ReportComment reports a comment as spam
func (h *CommentsHandler) ReportComment(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Report comment
	err = h.youtubeService.ReportComment(c.Request.Context(), user.TokenJSON, commentID)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, gin.H{"message": "Comment reported successfully"})
}

// ModerateComment moderates a comment (approve or reject)
func (h *CommentsHandler) ModerateComment(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Parse request body
	var request struct {
		Reject             bool   `json:"reject"`
		VideoID            string `json:"video_id"`
		CommentText        string `json:"comment_text"`
		CommentDisplay     string `json:"comment_display"`
		ChannelID          string `json:"author_channel_id,omitempty"`
		AuthorName         string `json:"author_name,omitempty"`
		IsSpam             bool   `json:"is_spam,omitempty"`
		IsStylizedText     bool   `json:"is_stylized_text,omitempty"`
		IsObfuscatedText   bool   `json:"is_obfuscated_text,omitempty"`
		IsBlacklistedWords bool   `json:"is_blacklisted_words,omitempty"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Moderate comment
	err = h.youtubeService.ModerateComment(c.Request.Context(), user.TokenJSON, []string{commentID}, request.Reject)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Determine moderation status
	status := "approved"
	if request.Reject {
		status = "rejected"
	}

	// Check if the comment already exists in our database
	if h.commentRepo != nil {
		existingComment, err := h.commentRepo.GetByCommentID(c.Request.Context(), commentID)
		if err == nil && existingComment != nil {
			err = h.commentRepo.UpdateModerationStatus(c.Request.Context(), commentID, status)
			if err != nil {
				// Log the error but don't fail the request
				log.Printf("Error updating moderation status for comment %s: %v", commentID, err)
			}
		}
	}

	utils.SuccessResponse(c, gin.H{"message": "Comment " + status + " successfully"})
}

// GetModeratedComments retrieves moderated comments with optional filtering
func (h *CommentsHandler) GetModeratedComments(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse filter parameters
	var filter models.CommentFilter
	if err := c.ShouldBindQuery(&filter); err != nil {
		utils.ValidationErrorResponse(c, "Invalid filter parameters: "+err.Error())
		return
	}

	// Find the user in the database to get their YouTube channel ID
	dbUser, err := h.userRepo.FindByID(c.Request.Context(), user.ID)
	if err != nil {
		utils.ServerErrorResponse(c, fmt.Errorf("failed to find user: %w", err))
		return
	}

	if filter.ModerationStatus == "pending" || filter.ModerationStatus == "spam" || filter.ModerationStatus == "rejected" || filter.ModerationStatus == "approved" {
		if dbUser.YoutubeChannelID != nil {
			filter.ChannelID = *dbUser.YoutubeChannelID
		}
	}

	// Get moderated comments
	comments, total, err := h.commentRepo.GetAll(c.Request.Context(), filter)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Calculate pagination metadata
	meta := map[string]interface{}{
		"total":     total,
		"page":      filter.Page,
		"page_size": filter.PageSize,
		"pages":     (total + filter.PageSize - 1) / filter.PageSize,
	}

	utils.SuccessResponseWithMeta(c, comments, meta)
}

// GetModeratedCommentByID retrieves a specific moderated comment by ID
func (h *CommentsHandler) GetModeratedCommentByID(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		utils.ValidationErrorResponse(c, "Invalid comment ID")
		return
	}

	// Get the moderated comment
	comment, err := h.commentRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	if comment == nil {
		utils.NotFoundResponse(c, "Moderated comment not found")
		return
	}

	utils.SuccessResponse(c, comment)
}

// ModerateCommentsBulk moderates multiple comments at once (approve or reject)
func (h *CommentsHandler) ModerateCommentsBulk(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse request body
	var request struct {
		CommentIDs     []string `json:"comment_ids" binding:"required"`
		Reject         bool     `json:"reject"`
		VideoID        string   `json:"video_id"`
		CommentDetails []struct {
			AuthorChannelID    string `json:"author_channel_id,omitempty"`
			CommentText        string `json:"comment_text"`
			CommentDisplay     string `json:"comment_display"`
			CommentID          string `json:"comment_id"`
			AuthorName         string `json:"author_name,omitempty"`
			IsSpam             bool   `json:"is_spam,omitempty"`
			IsStylizedText     bool   `json:"is_stylized_text,omitempty"`
			IsObfuscatedText   bool   `json:"is_obfuscated_text,omitempty"`
			IsBlacklistedWords bool   `json:"is_blacklisted_words,omitempty"`
		} `json:"comment_details"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	if len(request.CommentIDs) == 0 {
		utils.ValidationErrorResponse(c, "No comment IDs provided")
		return
	}

	// First, create a map of comment details for easier lookup
	commentDetailsMap := make(map[string]struct {
		CommentText        string
		CommentDisplay     string
		ChannelID          string
		AuthorName         string
		IsSpam             bool
		IsStylizedText     bool
		IsObfuscatedText   bool
		IsBlacklistedWords bool
	})

	for _, detail := range request.CommentDetails {
		commentDetailsMap[detail.CommentID] = struct {
			CommentText        string
			CommentDisplay     string
			ChannelID          string
			AuthorName         string
			IsSpam             bool
			IsStylizedText     bool
			IsObfuscatedText   bool
			IsBlacklistedWords bool
		}{
			CommentText:        detail.CommentText,
			CommentDisplay:     detail.CommentDisplay,
			ChannelID:          detail.AuthorChannelID,
			AuthorName:         detail.AuthorName,
			IsSpam:             detail.IsSpam,
			IsStylizedText:     detail.IsStylizedText,
			IsObfuscatedText:   detail.IsObfuscatedText,
			IsBlacklistedWords: detail.IsBlacklistedWords,
		}
	}

	// Get authenticated user's YouTube channel ID
	dbUser, err := h.userRepo.FindByID(c.Request.Context(), user.ID)
	if err != nil {
		utils.ServerErrorResponse(c, fmt.Errorf("failed to find user: %w", err))
		return
	}

	// Filter out comments where the author is the authenticated user
	filteredCommentIDs := make([]string, 0, len(request.CommentIDs))
	for _, commentID := range request.CommentIDs {
		details, exists := commentDetailsMap[commentID]
		if !exists {
			filteredCommentIDs = append(filteredCommentIDs, commentID)
			continue
		}

		// Compare channel IDs, handling nil pointer
		if dbUser.YoutubeChannelID == nil || details.ChannelID != *dbUser.YoutubeChannelID {
			filteredCommentIDs = append(filteredCommentIDs, commentID)
		}
	}

	if len(filteredCommentIDs) == 0 {
		utils.SuccessResponse(c, gin.H{
			"message": "No comments to moderate: all comments are your own",
		})
		return
	}

	// Moderate comments
	err = h.youtubeService.ModerateComment(c.Request.Context(), user.TokenJSON, filteredCommentIDs, request.Reject)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Determine moderation status
	status := "approved"
	if request.Reject {
		status = "rejected"
	}

	// Update or create records in the database for all comments
	if h.commentRepo != nil {
		// Process each comment ID
		for _, commentID := range filteredCommentIDs {
			// Try to get existing comment
			existingComment, err := h.commentRepo.GetByCommentID(c.Request.Context(), commentID)

			if err == nil && existingComment != nil {
				err = h.commentRepo.UpdateModerationStatus(c.Request.Context(), commentID, status)
				if err != nil {
					// Log the error but don't fail the request
					log.Printf("Error updating moderation status for comment %s: %v", commentID, err)
				}
			}
		}
	}

	utils.SuccessResponse(c, gin.H{
		"message": fmt.Sprintf("%d comments %s successfully", len(filteredCommentIDs), status),
	})
}

// GetChannels returns a list of channels that have comments in the system
func (h *CommentsHandler) GetChannels(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Use the repository to get distinct channels
	channels, err := h.commentRepo.GetChannels(c.Request.Context())
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, channels)
}

// RunSimilarityUpdate triggers the similarity update process for all comments
func (h *CommentsHandler) RunSimilarityUpdate(c *gin.Context) {
	// Create a batch updater
	batchUpdater := utils.NewBatchCommentUpdater(h.commentRepo.GetDB(), h.commentRepo, h.spamDetector)

	// Run the update in a goroutine
	go func() {
		ctx := context.Background()
		if err := batchUpdater.UpdateAllCommentsSimilarity(ctx); err != nil {
			log.Printf("Error in manual similarity update: %v", err)
		}
	}()

	c.JSON(http.StatusOK, gin.H{
		"status":  "success",
		"message": "Similarity update process started successfully",
	})
}

// GetCommentReplies retrieves replies for a specific comment
func (h *CommentsHandler) GetCommentReplies(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get comment ID from URL parameter
	commentID := c.Param("id")
	if commentID == "" {
		utils.ValidationErrorResponse(c, "Comment ID is required")
		return
	}

	// Parse pagination parameters
	pageToken := c.Query("pageToken")
	maxResultsStr := c.DefaultQuery("maxResults", "100")
	maxResults, err := strconv.ParseInt(maxResultsStr, 10, 64)
	if err != nil || maxResults <= 0 || maxResults > 100 {
		maxResults = 100 // Default value
	}

	// Get comment replies
	repliesResponse, err := h.youtubeService.GetCommentReplies(c.Request.Context(), user.TokenJSON, commentID, pageToken, maxResults)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Return replies with pagination metadata
	meta := map[string]interface{}{
		"nextPageToken":  repliesResponse.NextPageToken,
		"resultsPerPage": maxResults,
		"totalResults":   len(repliesResponse.Items),
	}

	utils.SuccessResponseWithMeta(c, repliesResponse.Items, meta)
}
