package utils

import (
	"context"
	"log"
	"sync"
	"time"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/services"
	"google.golang.org/api/youtube/v3"
)

// CommentProcessingJob represents a job to process comments for a video
type CommentProcessingJob struct {
	VideoID       string
	UserID        string
	UserTokenJSON string
	VideoRepo     *repository.VideoRepository
}

// CommentsHelper provides helper methods for processing YouTube comments
type CommentsHelper struct {
	youtubeService       services.YouTubeServiceInterface
	userRepo             *repository.UserRepository
	moderatedCommentRepo *repository.CommentRepository
	spamDetector         *SpamDetector

	// Queue processing
	jobQueue     chan CommentProcessingJob
	workerCount  int
	mutex        sync.Mutex
	isProcessing bool
}

// NewCommentsHelper creates a new CommentsHelper
func NewCommentsHelper(
	youtubeService services.YouTubeServiceInterface,
	userRepo *repository.UserRepository,
	moderatedCommentRepo *repository.CommentRepository,
	spamDetector *SpamDetector,
) *CommentsHelper {
	helper := &CommentsHelper{
		youtubeService:       youtubeService,
		userRepo:             userRepo,
		moderatedCommentRepo: moderatedCommentRepo,
		spamDetector:         spamDetector,
		jobQueue:             make(chan CommentProcessingJob, 1000), // Buffer of 1000 jobs
		workerCount:          2,                                     // Process 2 videos at a time
		isProcessing:         false,
	}

	return helper
}

// StartProcessing starts the comment processing workers
func (h *CommentsHelper) StartProcessing() {
	h.mutex.Lock()
	defer h.mutex.Unlock()

	if h.isProcessing {
		return // Already processing
	}

	h.isProcessing = true

	// Start worker goroutines
	for i := 0; i < h.workerCount; i++ {
		go h.worker()
	}

	log.Println("Started comment processing queue with", h.workerCount, "workers")
}

// StopProcessing stops the comment processing
func (h *CommentsHelper) StopProcessing() {
	h.mutex.Lock()
	defer h.mutex.Unlock()

	if !h.isProcessing {
		return
	}

	close(h.jobQueue)
	h.isProcessing = false

	log.Println("Stopped comment processing queue")
}

// worker is the goroutine that processes jobs from the queue
func (h *CommentsHelper) worker() {
	for job := range h.jobQueue {
		log.Printf("Processing comments for video %s", job.VideoID)
		h.processVideoComments(context.Background(), job.VideoID, job.UserID, job.UserTokenJSON, job.VideoRepo)
		log.Printf("Completed processing comments for video %s", job.VideoID)
	}
}

// EnqueueVideoForProcessing adds a video to the processing queue
func (h *CommentsHelper) EnqueueVideoForProcessing(videoID, userID, userTokenJSON string, videoRepo *repository.VideoRepository) {
	// Start processing if not already started
	h.mutex.Lock()
	if !h.isProcessing {
		h.isProcessing = true
		go h.StartProcessing()
	}
	h.mutex.Unlock()

	// Create a job and add it to the queue
	job := CommentProcessingJob{
		VideoID:       videoID,
		UserID:        userID,
		UserTokenJSON: userTokenJSON,
		VideoRepo:     videoRepo,
	}

	select {
	case h.jobQueue <- job:
		log.Printf("Enqueued video %s for comment processing", videoID)
	default:
		log.Printf("Queue is full, dropping job for video %s", videoID)
	}
}

// processVideoComments processes all comments for a video
func (h *CommentsHelper) processVideoComments(ctx context.Context, videoID string, userID, userTokenJSON string, videoRepo *repository.VideoRepository) {
	// Update the last_fetch_all_comments timestamp right away
	if videoRepo != nil {
		err := videoRepo.UpdateLastFetchAllComments(ctx, videoID)
		if err != nil {
			log.Printf("Error updating last_fetch_all_comments for video %s: %v", videoID, err)
		}
	}

	// Define max results per page
	maxResults := int64(100)

	// Start with no page token
	pageToken := ""

	// Loop until we've processed all pages
	for {
		// Get a page of comments
		commentsResponse, err := h.youtubeService.GetComments(ctx, userTokenJSON, videoID, pageToken, maxResults)
		if err != nil {
			log.Printf("Error fetching comments for video %s: %v", videoID, err)
			break
		}

		// Save this page of comments
		h.SaveComments(ctx, commentsResponse.Items, videoID, userID, userTokenJSON)

		// Update page token in the database
		if commentsResponse.NextPageToken != "" && videoRepo != nil {
			err := videoRepo.UpdateCommentsPageToken(ctx, videoID, commentsResponse.NextPageToken)
			if err != nil {
				log.Printf("Error saving comments page token for video %s: %v", videoID, err)
			} else {
				log.Printf("Saved comments page token %s for video %s", commentsResponse.NextPageToken, videoID)
			}
		}

		// Check if there are more pages
		if commentsResponse.NextPageToken == "" {
			break
		}

		// Update for the next iteration
		pageToken = commentsResponse.NextPageToken

		// Small delay to avoid rate limiting
		time.Sleep(666 * time.Millisecond)
	}

	log.Printf("Completed background comment fetching and saving for video %s", videoID)
}

// FetchAllComments retrieves all comments for a video
func (h *CommentsHelper) FetchAllComments(ctx context.Context, videoID string, userID, userTokenJSON string, videoRepo *repository.VideoRepository) {
	// Check if we should fetch all comments
	shouldFetchComments := true
	if videoRepo != nil {
		videoFromDB, err := videoRepo.GetByVideoID(ctx, videoID)
		if err == nil && videoFromDB != nil && videoFromDB.LastFetchAllComments != nil {
			// Only fetch comments once per hour
			hoursSinceLastFetch := time.Since(*videoFromDB.LastFetchAllComments).Hours()
			if hoursSinceLastFetch < 1.0 {
				shouldFetchComments = false
				log.Printf("Skipping comment fetch for video %s, last fetch was %.2f hours ago", videoID, hoursSinceLastFetch)
				return
			}
		}
	}

	if shouldFetchComments {
		// Instead of processing immediately, enqueue the job
		h.EnqueueVideoForProcessing(videoID, userID, userTokenJSON, videoRepo)
	}
}

// SaveComments saves a batch of comments to the database
func (h *CommentsHelper) SaveComments(ctx context.Context, commentThreads []*youtube.CommentThread, videoID, userID, userTokenJSON string) {
	for _, commentThread := range commentThreads {
		// Save the top-level comment
		topLevelComment := commentThread.Snippet.TopLevelComment
		if topLevelComment != nil {
			// Check if the comment is spam
			var isSpam bool
			var isStylizedText, isObfuscatedText, isBlacklistedWords bool

			if h.spamDetector != nil {
				// Pass 0 as the comment ID since we don't have an ID yet
				reasons, detected := h.spamDetector.DetectSpam(ctx, topLevelComment.Snippet.TextDisplay, 0)
				isSpam = detected
				isStylizedText = reasons.IsStylizedText
				isObfuscatedText = reasons.IsObfuscatedText
				isBlacklistedWords = reasons.IsBlacklistedWords

				// If comment contains stylized text, add it to blacklisted words
				if isStylizedText {
					// Use system as creator since this is automatic
					err := h.spamDetector.AddStylizedTextToBlacklist(ctx, topLevelComment.Snippet.TextDisplay, userID)
					if err != nil {
						log.Printf("Error adding stylized text to blacklist: %v", err)
					}
				}
			}

			// Save the comment author to the users table
			if h.userRepo != nil && topLevelComment.Snippet.AuthorChannelId != nil {
				authorChannelID := topLevelComment.Snippet.AuthorChannelId.Value
				authorName := topLevelComment.Snippet.AuthorDisplayName
				authorProfileImageUrl := topLevelComment.Snippet.AuthorProfileImageUrl

				if authorChannelID != "" {
					// Store the author in the users table
					_, err := h.userRepo.SaveCommentAuthor(
						ctx,
						authorChannelID,
						authorName,
						authorProfileImageUrl,
					)

					if err != nil {
						log.Printf("Error storing comment author in users table: %v", err)
					} else {
						log.Printf("Stored comment author in users table: %s (%s)", authorName, authorChannelID)
					}
				}
			}

			// Parse the published date
			publishedAt := ParseYouTubeTime(topLevelComment.Snippet.PublishedAt)

			moderatedComment := &models.Comment{
				VideoChannelID:     commentThread.Snippet.ChannelId,
				VideoID:            videoID,
				AuthorChannelID:    topLevelComment.Snippet.AuthorChannelId.Value,
				AuthorName:         topLevelComment.Snippet.AuthorDisplayName,
				CommentID:          topLevelComment.Id,
				CommentText:        topLevelComment.Snippet.TextOriginal,
				CommentDisplay:     topLevelComment.Snippet.TextDisplay,
				ModerationStatus:   "pending", // Default status
				IsSpam:             isSpam,
				IsStylizedText:     isStylizedText,
				IsObfuscatedText:   isObfuscatedText,
				IsBlacklistedWords: isBlacklistedWords,
				PublishedAt:        publishedAt,
			}

			// Save to database (ignore errors to not block the process)
			existingComment, err := h.moderatedCommentRepo.GetByCommentID(ctx, topLevelComment.Id)
			if err != nil || existingComment == nil {
				// Comment doesn't exist yet, create it
				commentID, err := h.moderatedCommentRepo.Create(ctx, moderatedComment)
				if err != nil {
					log.Printf("Error saving comment %s to database: %v", topLevelComment.Id, err)
				} else {
					// Check for similar comments and update is_similar flag
					if h.spamDetector != nil {
						err := h.spamDetector.UpdateCommentSimilarity(ctx, topLevelComment.Snippet.TextOriginal, commentID)
						if err != nil {
							log.Printf("Error checking comment similarity: %v", err)
						}
					}
				}
			}
		}

		// Process and save initial replies if they exist
		if commentThread.Replies != nil {
			h.SaveReplies(ctx, commentThread.Replies.Comments, videoID, userID)

			// Check if there are more replies to fetch
			if commentThread.Snippet.TotalReplyCount > int64(len(commentThread.Replies.Comments)) {
				h.FetchAllReplies(ctx, commentThread.Id, videoID, userID, userTokenJSON)
			}
		} else if commentThread.Snippet.TotalReplyCount > 0 {
			// There are replies but they weren't included in the initial response
			h.FetchAllReplies(ctx, commentThread.Id, videoID, userID, userTokenJSON)
		}
	}
}

// SaveReplies saves a batch of reply comments to the database
func (h *CommentsHelper) SaveReplies(ctx context.Context, replies []*youtube.Comment, videoID, userID string) {
	for _, reply := range replies {
		// Check if the reply is spam
		var isSpam bool
		var isStylizedText, isObfuscatedText, isBlacklistedWords bool

		if h.spamDetector != nil {
			// Pass 0 as the comment ID since we don't have an ID yet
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
				// Store the author in the users table
				_, err := h.userRepo.SaveCommentAuthor(
					ctx,
					authorChannelID,
					authorName,
					authorProfileImageUrl,
				)

				if err != nil {
					log.Printf("Error storing reply author in users table: %v", err)
				} else {
					log.Printf("Stored reply author in users table: %s (%s)", authorName, authorChannelID)
				}
			}
		}

		// Parse the published date
		publishedAt := ParseYouTubeTime(reply.Snippet.PublishedAt)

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
			PublishedAt:        publishedAt,
		}

		// Save to database (ignore errors to not block the process)
		existingReply, err := h.moderatedCommentRepo.GetByCommentID(ctx, reply.Id)
		if err != nil || existingReply == nil {
			// Comment doesn't exist yet, create it
			replyID, err := h.moderatedCommentRepo.Create(ctx, moderatedReply)
			if err != nil {
				log.Printf("Error saving reply %s to database: %v", reply.Id, err)
			} else {
				// Check for similar comments and update is_similar flag
				if h.spamDetector != nil {
					err := h.spamDetector.UpdateCommentSimilarity(ctx, reply.Snippet.TextOriginal, replyID)
					if err != nil {
						log.Printf("Error checking reply similarity: %v", err)
					}
				}
			}
		}
	}
}

// FetchAllReplies fetches all replies for a comment thread
func (h *CommentsHelper) FetchAllReplies(ctx context.Context, parentId, videoID, userID, userTokenJSON string) {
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
		h.SaveReplies(ctx, repliesResponse.Items, videoID, userID)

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
