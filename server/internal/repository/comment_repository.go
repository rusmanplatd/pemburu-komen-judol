package repository

import (
	"context"
	"database/sql"
	"fmt"
	"log"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
)

// CommentRepository handles database operations for moderated comments
type CommentRepository struct {
	db *sql.DB
}

// NewModeratedCommentRepository creates a new moderated comment repository
func NewModeratedCommentRepository(db *sql.DB) *CommentRepository {
	return &CommentRepository{
		db: db,
	}
}

// Create adds a new moderated comment to the database
func (r *CommentRepository) Create(ctx context.Context, comment *models.Comment) (int, error) {
	query := `
		INSERT INTO comments (
			video_channel_id, video_id, author_channel_id, author_name, comment_id, comment_text, comment_display,
			moderation_status, is_spam, is_stylized_text, is_obfuscated_text, is_blacklisted_words, is_similar, published_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
		) ON CONFLICT (comment_id) DO UPDATE SET
			video_channel_id = $1,
			video_id = $2,
			author_channel_id = $3,
			author_name = $4,
			comment_text = $6,
			comment_display = $7,
			moderation_status = $8,
			is_spam = $9,
			is_stylized_text = $10,
			is_obfuscated_text = $11,
			is_blacklisted_words = $12,
			is_similar = $13,
			published_at = $14
		RETURNING id
	`

	var id int
	err := r.db.QueryRowContext(
		ctx,
		query,
		comment.VideoChannelID,
		comment.VideoID,
		comment.AuthorChannelID,
		comment.AuthorName,
		comment.CommentID,
		comment.CommentText,
		comment.CommentDisplay,
		comment.ModerationStatus,
		comment.IsSpam,
		comment.IsStylizedText,
		comment.IsObfuscatedText,
		comment.IsBlacklistedWords,
		comment.IsSimilar,
		comment.PublishedAt,
	).Scan(&id)

	if err != nil {
		return 0, fmt.Errorf("failed to insert moderated comment: %w", err)
	}

	return id, nil
}

// GetByID retrieves a moderated comment by ID
func (r *CommentRepository) GetByID(ctx context.Context, id int) (*models.Comment, error) {
	query := `
		SELECT c.id, c.video_channel_id, c.video_id, c.author_channel_id, c.author_name,
		       u.picture as author_profile_image, c.comment_id, c.comment_text, c.comment_display,
		       c.moderation_status, c.is_spam, c.is_stylized_text, c.is_obfuscated_text,
		       c.is_blacklisted_words, c.is_similar, c.moderated_at, c.published_at
		FROM comments c
		LEFT JOIN users u ON c.author_channel_id = u.youtube_channel_id
		WHERE c.id = $1
	`

	var comment models.Comment
	var authorProfileImage sql.NullString

	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&comment.ID,
		&comment.VideoChannelID,
		&comment.VideoID,
		&comment.AuthorChannelID,
		&comment.AuthorName,
		&authorProfileImage,
		&comment.CommentID,
		&comment.CommentText,
		&comment.CommentDisplay,
		&comment.ModerationStatus,
		&comment.IsSpam,
		&comment.IsStylizedText,
		&comment.IsObfuscatedText,
		&comment.IsBlacklistedWords,
		&comment.IsSimilar,
		&comment.ModeratedAt,
		&comment.PublishedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get moderated comment: %w", err)
	}

	if authorProfileImage.Valid {
		comment.AuthorProfileImage = authorProfileImage.String
	}

	return &comment, nil
}

// GetByCommentID retrieves a moderated comment by comment_id
func (r *CommentRepository) GetByCommentID(ctx context.Context, commentID string) (*models.Comment, error) {
	query := `
		SELECT c.id, c.video_channel_id, c.video_id, c.author_channel_id, c.author_name,
		       u.picture as author_profile_image, c.comment_id, c.comment_text, c.comment_display,
		       c.moderation_status, c.is_spam, c.is_stylized_text, c.is_obfuscated_text,
		       c.is_blacklisted_words, c.is_similar, c.moderated_at, c.published_at
		FROM comments c
		LEFT JOIN users u ON c.author_channel_id = u.youtube_channel_id
		WHERE c.comment_id = $1
	`

	var comment models.Comment
	var authorProfileImage sql.NullString

	err := r.db.QueryRowContext(ctx, query, commentID).Scan(
		&comment.ID,
		&comment.VideoChannelID,
		&comment.VideoID,
		&comment.AuthorChannelID,
		&comment.AuthorName,
		&authorProfileImage,
		&comment.CommentID,
		&comment.CommentText,
		&comment.CommentDisplay,
		&comment.ModerationStatus,
		&comment.IsSpam,
		&comment.IsStylizedText,
		&comment.IsObfuscatedText,
		&comment.IsBlacklistedWords,
		&comment.IsSimilar,
		&comment.ModeratedAt,
		&comment.PublishedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get moderated comment: %w", err)
	}

	if authorProfileImage.Valid {
		comment.AuthorProfileImage = authorProfileImage.String
	}

	return &comment, nil
}

// GetAll retrieves all moderated comments with optional filtering
func (r *CommentRepository) GetAll(ctx context.Context, filter models.CommentFilter) ([]*models.Comment, int, error) {
	// Base query with a join to the users table to get profile images
	baseQuery := `
		FROM comments c
		LEFT JOIN users u ON c.author_channel_id = u.youtube_channel_id
	`

	// Build the WHERE clause based on filter parameters
	whereClause := "WHERE 1=1"
	var args []interface{}
	argCount := 0

	if filter.VideoID != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND c.video_id = $%d", argCount)
		args = append(args, filter.VideoID)
	}

	if filter.ChannelID != "" && filter.ChannelID != "all" {
		argCount++
		whereClause += fmt.Sprintf(" AND c.video_channel_id = $%d", argCount)
		args = append(args, filter.ChannelID)
	}

	if filter.ModerationStatus != "" && filter.ModerationStatus != "all" {
		argCount++
		whereClause += fmt.Sprintf(" AND c.moderation_status = $%d", argCount)
		args = append(args, filter.ModerationStatus)
	}

	if filter.IsSpam != nil && *filter.IsSpam {
		argCount++
		whereClause += fmt.Sprintf(" AND c.is_spam = $%d", argCount)
		args = append(args, true)
	}

	if filter.IsSimilar != nil && *filter.IsSimilar {
		argCount++
		whereClause += fmt.Sprintf(" AND c.is_similar = $%d", argCount)
		args = append(args, true)
	}

	if filter.IsStylizedText != nil && *filter.IsStylizedText {
		argCount++
		whereClause += fmt.Sprintf(" AND c.is_stylized_text = $%d", argCount)
		args = append(args, true)
	}

	if filter.IsObfuscatedText != nil && *filter.IsObfuscatedText {
		argCount++
		whereClause += fmt.Sprintf(" AND c.is_obfuscated_text = $%d", argCount)
		args = append(args, true)
	}

	if filter.IsBlacklistedWords != nil && *filter.IsBlacklistedWords {
		argCount++
		whereClause += fmt.Sprintf(" AND c.is_blacklisted_words = $%d", argCount)
		args = append(args, true)
	}

	if filter.Keyword != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND (c.comment_text ILIKE $%d OR c.author_name ILIKE $%d)", argCount, argCount)
		args = append(args, "%"+filter.Keyword+"%")
	}

	// Add date range filter
	if filter.StartDate != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND c.published_at >= $%d", argCount)
		args = append(args, filter.StartDate)
	}

	if filter.EndDate != "" {
		argCount++
		whereClause += fmt.Sprintf(" AND c.published_at <= $%d", argCount)
		args = append(args, filter.EndDate)
	}

	// Get total count
	countQuery := fmt.Sprintf("SELECT COUNT(*) %s %s", baseQuery, whereClause)
	var total int
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&total)
	if err != nil {
		if err == sql.ErrNoRows {
			// No comments found, return empty slice and zero count
			return []*models.Comment{}, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to count moderated comments: %w", err)
	}

	// Calculate pagination
	if filter.Page < 1 {
		filter.Page = 1
	}
	if filter.PageSize < 1 {
		filter.PageSize = 20
	}

	offset := (filter.Page - 1) * filter.PageSize
	limit := filter.PageSize

	// Add pagination parameters
	args = append(args, limit, offset)

	// Build the main query with author profile image from users table
	query := fmt.Sprintf(`
		SELECT c.id, c.video_channel_id, c.video_id, c.author_channel_id, c.author_name,
               u.picture as author_profile_image, c.comment_id, c.comment_text, c.comment_display,
		       c.moderation_status, c.is_spam, c.is_stylized_text, c.is_obfuscated_text,
		       c.is_blacklisted_words, c.is_similar, c.moderated_at, c.published_at
		%s
		%s
		ORDER BY c.published_at DESC
		LIMIT $%d OFFSET $%d
	`, baseQuery, whereClause, argCount+1, argCount+2)

	log.Println("query", query)
	log.Println(args...)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query moderated comments: %w", err)
	}
	defer rows.Close()

	var comments []*models.Comment
	for rows.Next() {
		var comment models.Comment
		var authorProfileImage sql.NullString

		err := rows.Scan(
			&comment.ID,
			&comment.VideoChannelID,
			&comment.VideoID,
			&comment.AuthorChannelID,
			&comment.AuthorName,
			&authorProfileImage,
			&comment.CommentID,
			&comment.CommentText,
			&comment.CommentDisplay,
			&comment.ModerationStatus,
			&comment.IsSpam,
			&comment.IsStylizedText,
			&comment.IsObfuscatedText,
			&comment.IsBlacklistedWords,
			&comment.IsSimilar,
			&comment.ModeratedAt,
			&comment.PublishedAt,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan moderated comment: %w", err)
		}

		if authorProfileImage.Valid {
			comment.AuthorProfileImage = authorProfileImage.String
		}

		comments = append(comments, &comment)
	}

	if err = rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating over moderated comments: %w", err)
	}

	return comments, total, nil
}

// UpdateModerationStatus updates the moderation status of a comment by its comment ID
func (r *CommentRepository) UpdateModerationStatus(ctx context.Context, commentID string, status string) error {
	query := `
		UPDATE comments
		SET is_spam = $1, moderation_status = $2, moderated_at = NOW()
		WHERE comment_id = $3
	`

    isSpam := false
    if status == "rejected" {
        isSpam = true
    }

	_, err := r.db.ExecContext(
		ctx,
		query,
		isSpam,
		status,
		commentID,
	)

	if err != nil {
		return fmt.Errorf("failed to update moderation status: %w", err)
	}

	return nil
}

// GetChannels returns a list of distinct channel IDs and names
func (r *CommentRepository) GetChannels(ctx context.Context) ([]map[string]string, error) {
	query := `
		SELECT DISTINCT v.channel_id as id, u.name as title, u.picture
		FROM comments c
		JOIN videos v ON c.video_id = v.video_id
		JOIN users u ON v.channel_id = u.youtube_channel_id
		WHERE v.channel_id IS NOT NULL AND v.channel_id != ''
		ORDER BY u.name
	`

	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to query channels: %w", err)
	}
	defer rows.Close()

	channels := []map[string]string{}
	for rows.Next() {
		var id, title, picture string
		if err := rows.Scan(&id, &title, &picture); err != nil {
			return nil, fmt.Errorf("failed to scan channel: %w", err)
		}
		channels = append(channels, map[string]string{
			"id":      id,
			"title":   title,
			"picture": picture,
		})
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating channels: %w", err)
	}

	return channels, nil
}

// UpdateIsSimilar updates the is_similar flag of a comment by its ID
func (r *CommentRepository) UpdateIsSimilar(ctx context.Context, id int, isSimilar bool) error {
	query := `
		UPDATE comments
		SET
			is_similar = $1
			-- , is_spam = is_spam OR $2
		WHERE id = $2
	`

	// isSpam := false
	// if isSimilar {
	// 	isSpam = true
	// }

	_, err := r.db.ExecContext(
		ctx,
		query,
		isSimilar,
		// isSpam,
		id,
	)

	if err != nil {
		return fmt.Errorf("failed to update is_similar status: %w", err)
	}

	return nil
}

// FindSimilarComments returns the count of comments with text similar to the provided text
func (r *CommentRepository) FindSimilarComments(ctx context.Context, text string, excludeID int) (int, error) {
	// Use PostgreSQL's full text search and similarity functions for more accurate matching
	// 1. First try exact matches
	// 2. Then try string similarity with a threshold
	// 3. Then try trigram similarity for more fuzzy matching

	query := `
		WITH normalized_text AS (
			-- Normalize the input text: lowercase, remove extra spaces
			SELECT lower(regexp_replace($1, '\\s+', ' ', 'g')) AS text
		),
		similar_comments AS (
			-- First: exact match after normalization
			SELECT id FROM comments
			WHERE id != $2
			AND lower(regexp_replace(comment_text, '\\s+', ' ', 'g')) = (SELECT text FROM normalized_text)

			UNION

			-- Second: word similarity using tsvector/tsquery (full text search)
			SELECT id FROM comments
			WHERE id != $2
			AND to_tsvector('english', comment_text) @@ plainto_tsquery('english', $1)
			AND length(comment_text) > 0
			AND abs(length(comment_text) - length((SELECT text FROM normalized_text))) < length((SELECT text FROM normalized_text)) * 0.3

			UNION

			-- Third: string similarity using Levenshtein distance
			SELECT id FROM comments
			WHERE id != $2
			AND comment_text != ''
			AND length(comment_text) > 10
			AND abs(length(comment_text) - length($1)) < length($1) * 0.5  -- Similar length check
			AND similarity(lower(comment_text), lower($1)) > 0.6  -- At least 60% similar
		)
		SELECT COUNT(*) FROM similar_comments
	`

	var count int
	err := r.db.QueryRowContext(ctx, query, text, excludeID).Scan(&count)
	if err != nil {
		if err == sql.ErrNoRows {
			// No similar comments found
			return 0, nil
		}
		return 0, fmt.Errorf("failed to count similar comments: %w", err)
	}

	return count, nil
}

// GetDB returns the database connection
func (r *CommentRepository) GetDB() *sql.DB {
	return r.db
}
