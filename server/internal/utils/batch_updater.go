package utils

import (
	"context"
	"database/sql"
	"log"
	"time"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
)

// BatchCommentUpdater provides functions for batch updating comment data
type BatchCommentUpdater struct {
	db           *sql.DB
	commentRepo  *repository.CommentRepository
	spamDetector *SpamDetector
	batchSize    int
	processDelay time.Duration
}

// NewBatchCommentUpdater creates a new batch comment updater
func NewBatchCommentUpdater(
	db *sql.DB,
	commentRepo *repository.CommentRepository,
	spamDetector *SpamDetector,
) *BatchCommentUpdater {
	return &BatchCommentUpdater{
		db:           db,
		commentRepo:  commentRepo,
		spamDetector: spamDetector,
		batchSize:    100,
		processDelay: 500 * time.Millisecond,
	}
}

// UpdateAllCommentsSimilarity updates the similarity status for all comments
func (b *BatchCommentUpdater) UpdateAllCommentsSimilarity(ctx context.Context) error {
	log.Println("Starting batch update of comment similarity status")

	// Query to get all comments in batches
	query := `
		SELECT id, comment_text
		FROM comments
		ORDER BY id
		LIMIT $1 OFFSET $2
	`

	offset := 0
	for {
		rows, err := b.db.QueryContext(ctx, query, b.batchSize, offset)
		if err != nil {
			return err
		}

		comments := make([]models.Comment, 0, b.batchSize)
		for rows.Next() {
			var comment models.Comment
			if err := rows.Scan(&comment.ID, &comment.CommentText); err != nil {
				rows.Close()
				return err
			}
			comments = append(comments, comment)
		}
		rows.Close()

		if len(comments) == 0 {
			break
		}

		// Process this batch
		for _, comment := range comments {
			err := b.spamDetector.UpdateCommentSimilarity(ctx, comment.CommentText, comment.ID)
			if err != nil {
				log.Printf("Error updating similarity for comment ID %d: %v", comment.ID, err)
				continue
			}
		}

		log.Printf("Processed %d comments for similarity (offset: %d)", len(comments), offset)

		// Move to next batch
		offset += b.batchSize

		// Short delay to avoid overwhelming the database
		time.Sleep(b.processDelay)
	}

	log.Println("Completed batch update of comment similarity status")
	return nil
}

// RunSimilarityBatchUpdate runs the similarity update as a background process
func (b *BatchCommentUpdater) RunSimilarityBatchUpdate() {
	go func() {
		ctx := context.Background()
		if err := b.UpdateAllCommentsSimilarity(ctx); err != nil {
			log.Printf("Error in batch similarity update: %v", err)
		}
	}()
}
