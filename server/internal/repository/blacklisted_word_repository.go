package repository

import (
	"context"
	"database/sql"
	"fmt"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
)

// BlacklistedWordRepository handles database operations for blacklisted words
type BlacklistedWordRepository struct {
	db *sql.DB
}

// NewBlacklistedWordRepository creates a new blacklisted word repository
func NewBlacklistedWordRepository(db *sql.DB) *BlacklistedWordRepository {
	return &BlacklistedWordRepository{
		db: db,
	}
}

// Create adds a new blacklisted word to the database
func (r *BlacklistedWordRepository) Create(ctx context.Context, word *models.BlacklistedWord) (int, error) {
	query := `
		INSERT INTO blacklisted_words (
			word, description, created_by
		) VALUES (
			$1, $2, $3
		) ON CONFLICT (word) DO UPDATE SET description = $2
		RETURNING id
	`

	var id int
	err := r.db.QueryRowContext(
		ctx,
		query,
		word.Word,
		word.Description,
		word.CreatedBy,
	).Scan(&id)

	if err != nil {
		return 0, fmt.Errorf("failed to insert blacklisted word: %w", err)
	}

	return id, nil
}

// GetByID retrieves a blacklisted word by ID
func (r *BlacklistedWordRepository) GetByID(ctx context.Context, id int) (*models.BlacklistedWord, error) {
	query := `
		SELECT id, word, description, created_by, created_at
		FROM blacklisted_words
		WHERE id = $1
	`

	var word models.BlacklistedWord
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&word.ID,
		&word.Word,
		&word.Description,
		&word.CreatedBy,
		&word.CreatedAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, fmt.Errorf("failed to get blacklisted word: %w", err)
	}

	return &word, nil
}

// GetAll retrieves all blacklisted words with optional filtering
func (r *BlacklistedWordRepository) GetAll(ctx context.Context, filter models.BlacklistedWordFilter) ([]*models.BlacklistedWord, int, error) {
	// Build the WHERE clause based on filters
	whereClause := "WHERE 1=1"
	args := []interface{}{}
	argCount := 1

	if filter.Word != "" {
		whereClause += fmt.Sprintf(" AND word LIKE $%d", argCount)
		args = append(args, "%"+filter.Word+"%")
		argCount++
	}

	// Get total count
	countQuery := fmt.Sprintf("SELECT COUNT(*) FROM blacklisted_words %s", whereClause)
	var total int
	err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&total)
	if err != nil {
		if err == sql.ErrNoRows {
			// No blacklisted words found, return empty slice and zero count
			return []*models.BlacklistedWord{}, 0, nil
		}
		return nil, 0, fmt.Errorf("failed to count blacklisted words: %w", err)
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

	// Build the main query
	query := fmt.Sprintf(`
		SELECT id, word, description, created_by, created_at
		FROM blacklisted_words
		%s
		ORDER BY created_at DESC
		LIMIT $%d OFFSET $%d
	`, whereClause, argCount, argCount+1)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query blacklisted words: %w", err)
	}
	defer rows.Close()

	var words []*models.BlacklistedWord
	for rows.Next() {
		var word models.BlacklistedWord
		err := rows.Scan(
			&word.ID,
			&word.Word,
			&word.Description,
			&word.CreatedBy,
			&word.CreatedAt,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan blacklisted word: %w", err)
		}
		words = append(words, &word)
	}

	if err = rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating over blacklisted words: %w", err)
	}

	return words, total, nil
}

// Update updates a blacklisted word
func (r *BlacklistedWordRepository) Update(ctx context.Context, word *models.BlacklistedWord) error {
	query := `
		UPDATE blacklisted_words
		SET word = $1, description = $2
		WHERE id = $3
	`

	_, err := r.db.ExecContext(
		ctx,
		query,
		word.Word,
		word.Description,
		word.ID,
	)

	if err != nil {
		return fmt.Errorf("failed to update blacklisted word: %w", err)
	}

	return nil
}

// Delete deletes a blacklisted word
func (r *BlacklistedWordRepository) Delete(ctx context.Context, id int) error {
	query := `
		DELETE FROM blacklisted_words
		WHERE id = $1
	`

	_, err := r.db.ExecContext(ctx, query, id)
	if err != nil {
		return fmt.Errorf("failed to delete blacklisted word: %w", err)
	}

	return nil
}

// GetAllWords retrieves all blacklisted words as a simple list of strings
func (r *BlacklistedWordRepository) GetAllWords(ctx context.Context) ([]string, error) {
	query := `
		SELECT word
		FROM blacklisted_words
		ORDER BY word
	`

	rows, err := r.db.QueryContext(ctx, query)
	if err != nil {
		return nil, fmt.Errorf("failed to query blacklisted words: %w", err)
	}
	defer rows.Close()

	var words []string
	for rows.Next() {
		var word string
		err := rows.Scan(&word)
		if err != nil {
			return nil, fmt.Errorf("failed to scan blacklisted word: %w", err)
		}
		words = append(words, word)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over blacklisted words: %w", err)
	}

	return words, nil
}
