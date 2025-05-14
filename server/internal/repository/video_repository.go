package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"github.com/lib/pq"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
)

// VideoRepository handles database operations for videos
type VideoRepository struct {
	db *sql.DB
}

// NewVideoRepository creates a new video repository
func NewVideoRepository(db *sql.DB) *VideoRepository {
	return &VideoRepository{
		db: db,
	}
}

// Create adds a new video to the database or updates it if it already exists
func (r *VideoRepository) CreateOrUpdate(ctx context.Context, video *models.Video) error {
	// Start a transaction
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("failed to begin transaction: %w", err)
	}
	// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
	defer tx.Rollback()

	query := `
		INSERT INTO videos (
			video_id, channel_id, title, description, thumbnail_url, 
			published_at, duration, view_count, like_count, comment_count, 
			privacy_status, category_id, tags, comments_page_token, last_fetch_all_comments, created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17
		) ON CONFLICT (video_id) DO UPDATE SET
			title = $3,
			description = $4,
			thumbnail_url = $5,
			duration = $7,
			view_count = $8,
			like_count = $9,
			comment_count = $10,
			privacy_status = $11,
			category_id = $12,
			tags = $13,
			comments_page_token = $14,
			updated_at = $17
		RETURNING id
	`

	now := time.Now()

	var id int
	err = tx.QueryRowContext(
		ctx,
		query,
		video.VideoID,
		video.ChannelID,
		video.Title,
		video.Description,
		video.ThumbnailURL,
		video.PublishedAt,
		video.Duration,
		video.ViewCount,
		video.LikeCount,
		video.CommentCount,
		video.PrivacyStatus,
		video.CategoryID,
		pq.Array(video.Tags),
		video.CommentsPageToken,
		video.LastFetchAllComments,
		now,
		now,
	).Scan(&id)

	if err != nil {
		return fmt.Errorf("failed to insert or update video: %w", err)
	}

	video.ID = id

	// Commit the transaction
	if err := tx.Commit(); err != nil {
		return fmt.Errorf("failed to commit transaction: %w", err)
	}

	return nil
}

// GetByVideoID retrieves a video by its YouTube video ID
func (r *VideoRepository) GetByVideoID(ctx context.Context, videoID string) (*models.Video, error) {
	// Start a transaction
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to begin transaction: %w", err)
	}
	// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
	defer tx.Rollback()

	query := `
		SELECT id, video_id, channel_id, title, description, thumbnail_url, 
			published_at, duration, view_count, like_count, comment_count, 
			privacy_status, category_id, tags, comments_page_token, last_fetch_all_comments, created_at, updated_at
		FROM videos
		WHERE video_id = $1
	`

	var video models.Video
	var lastFetchAllComments sql.NullTime

	err = tx.QueryRowContext(ctx, query, videoID).Scan(
		&video.ID,
		&video.VideoID,
		&video.ChannelID,
		&video.Title,
		&video.Description,
		&video.ThumbnailURL,
		&video.PublishedAt,
		&video.Duration,
		&video.ViewCount,
		&video.LikeCount,
		&video.CommentCount,
		&video.PrivacyStatus,
		&video.CategoryID,
		pq.Array(&video.Tags),
		&video.CommentsPageToken,
		&lastFetchAllComments,
		&video.CreatedAt,
		&video.UpdatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			// Commit the transaction even though no rows were found
			if commitErr := tx.Commit(); commitErr != nil {
				return nil, fmt.Errorf("failed to commit transaction after no rows found: %w", commitErr)
			}
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get video: %w", err)
	}

	if lastFetchAllComments.Valid {
		video.LastFetchAllComments = &lastFetchAllComments.Time
	}

	// Commit the transaction
	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("failed to commit transaction: %w", err)
	}

	return &video, nil
}

// GetByUserID retrieves all videos for a specific user
func (r *VideoRepository) GetByUserID(ctx context.Context, userID string, limit, offset int) ([]*models.Video, int, error) {
	// Get total count
	countQuery := "SELECT COUNT(*) FROM videos"
	var total int
	err := r.db.QueryRowContext(ctx, countQuery, userID).Scan(&total)
	if err != nil {
		if err == sql.ErrNoRows {
			// No videos found, return empty slice and zero count
			return []*models.Video{}, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to count videos: %w", err)
	}

	// Main query with pagination
	query := `
		SELECT id, video_id, channel_id, title, description, thumbnail_url, 
			published_at, duration, view_count, like_count, comment_count, 
			privacy_status, category_id, tags, comments_page_token, last_fetch_all_comments, created_at, updated_at
		FROM videos
		ORDER BY published_at DESC
		LIMIT $2 OFFSET $3
	`

	rows, err := r.db.QueryContext(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query videos: %w", err)
	}
	defer rows.Close()

	var videos []*models.Video
	for rows.Next() {
		var video models.Video
		var lastFetchAllComments sql.NullTime

		err := rows.Scan(
			&video.ID,
			&video.VideoID,
			&video.ChannelID,
			&video.Title,
			&video.Description,
			&video.ThumbnailURL,
			&video.PublishedAt,
			&video.Duration,
			&video.ViewCount,
			&video.LikeCount,
			&video.CommentCount,
			&video.PrivacyStatus,
			&video.CategoryID,
			pq.Array(&video.Tags),
			&video.CommentsPageToken,
			&lastFetchAllComments,
			&video.CreatedAt,
			&video.UpdatedAt,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan video row: %w", err)
		}

		if lastFetchAllComments.Valid {
			video.LastFetchAllComments = &lastFetchAllComments.Time
		}

		videos = append(videos, &video)
	}

	if err := rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating video rows: %w", err)
	}

	return videos, total, nil
}

// UpdateCommentsPageToken updates the comments page token for a video
func (r *VideoRepository) UpdateCommentsPageToken(ctx context.Context, videoID string, pageToken string) error {
	query := `
		UPDATE videos
		SET comments_page_token = $1, updated_at = $2
		WHERE video_id = $3
	`

	now := time.Now()
	result, err := r.db.ExecContext(ctx, query, pageToken, now, videoID)
	if err != nil {
		return fmt.Errorf("failed to update comments page token: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("video not found: %s", videoID)
	}

	return nil
}

// UpdateLastFetchAllComments updates the last_fetch_all_comments timestamp for a video
func (r *VideoRepository) UpdateLastFetchAllComments(ctx context.Context, videoID string) error {
	query := `
		UPDATE videos
		SET last_fetch_all_comments = $1, updated_at = $2
		WHERE video_id = $3
	`

	now := time.Now()
	result, err := r.db.ExecContext(ctx, query, now, now, videoID)
	if err != nil {
		return fmt.Errorf("failed to update last_fetch_all_comments: %w", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("failed to get rows affected: %w", err)
	}

	if rowsAffected == 0 {
		return fmt.Errorf("video not found: %s", videoID)
	}

	return nil
}

// GetDB returns the database connection
func (r *VideoRepository) GetDB() *sql.DB {
	return r.db
}
