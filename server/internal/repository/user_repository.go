package repository

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v4/pgxpool"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
)

// UserRepository handles database operations for users
type UserRepository struct {
	pool *pgxpool.Pool
}

// NewUserRepository creates a new UserRepository
func NewUserRepository(dbURL string) *UserRepository {
	// Create connection pool
	config, err := pgxpool.ParseConfig(dbURL)
	if err != nil {
		panic(err)
	}

	// Set reasonable defaults for the connection pool
	config.MaxConns = 10
	config.MinConns = 2
	config.MaxConnLifetime = time.Hour
	config.MaxConnIdleTime = 30 * time.Minute

	// Connect to the database
	pool, err := pgxpool.ConnectConfig(context.Background(), config)
	if err != nil {
		panic(err)
	}

	return &UserRepository{
		pool: pool,
	}
}

// FindByGoogleID finds a user by their Google ID
func (r *UserRepository) FindByGoogleID(ctx context.Context, googleID string) (*models.User, error) {
	query := `
		SELECT id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
		FROM users
		WHERE google_id = $1
	`

	var user models.User
	err := r.pool.QueryRow(ctx, query, googleID).Scan(
		&user.ID,
		&user.GoogleID,
		&user.YoutubeChannelID,
		&user.YoutubeChannelHandle,
		&user.Email,
		&user.Name,
		&user.GivenName,
		&user.FamilyName,
		&user.Locale,
		&user.VerifiedEmail,
		&user.Picture,
		&user.GoogleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			// No user found with this Google ID, return nil without error
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

// CreateUser creates a new user in the database
func (r *UserRepository) CreateUser(ctx context.Context, user *models.User) error {
	// Use a transaction to ensure atomicity
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
	defer tx.Rollback(ctx)

	// Check if the channel handle is already used
	if user.YoutubeChannelHandle != nil && *user.YoutubeChannelHandle != "" {
		handleCheckQuery := `
			SELECT COUNT(*) FROM users WHERE youtube_channel_handle = $1
		`
		var count int
		err = tx.QueryRow(ctx, handleCheckQuery, *user.YoutubeChannelHandle).Scan(&count)
		if err != nil {
			return err
		}
	}

	// Use a different query based on whether youtube_channel_handle is empty
	var query string
	var args []interface{}

	if user.YoutubeChannelHandle == nil || *user.YoutubeChannelHandle == "" {
		// If youtube_channel_handle is empty, use NULL
		query = `
			INSERT INTO users (
				id, google_id, youtube_channel_id, email, name, given_name, family_name, locale,
				verified_email, picture, google_tokens, created_at, updated_at, last_login_at
			) VALUES (
				$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
			)
		`
		args = []interface{}{
			user.ID,
			user.GoogleID,
			user.YoutubeChannelID,
			user.Email,
			user.Name,
			user.GivenName,
			user.FamilyName,
			user.Locale,
			user.VerifiedEmail,
			user.Picture,
			user.GoogleTokens,
			user.CreatedAt,
			user.UpdatedAt,
			user.LastLoginAt,
		}
	} else {
		// If youtube_channel_handle has a value, include it
		query = `
			INSERT INTO users (
				id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name, family_name, locale,
				verified_email, picture, google_tokens, created_at, updated_at, last_login_at
			) VALUES (
				$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
			)
		`
		args = []interface{}{
			user.ID,
			user.GoogleID,
			user.YoutubeChannelID,
			user.YoutubeChannelHandle,
			user.Email,
			user.Name,
			user.GivenName,
			user.FamilyName,
			user.Locale,
			user.VerifiedEmail,
			user.Picture,
			user.GoogleTokens,
			user.CreatedAt,
			user.UpdatedAt,
			user.LastLoginAt,
		}
	}

	_, err = tx.Exec(ctx, query, args...)
	if err != nil {
		return err
	}

	// Commit the transaction
	return tx.Commit(ctx)
}

// UpdateUser updates an existing user in the database
func (r *UserRepository) UpdateUser(ctx context.Context, user *models.User) error {
	// Use a transaction to ensure atomicity
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
	defer tx.Rollback(ctx)

	// First, get the current user data to check if the handle is changing
	getCurrentQuery := `
		SELECT youtube_channel_handle FROM users WHERE id = $1
	`
	var currentHandle sql.NullString
	err = tx.QueryRow(ctx, getCurrentQuery, user.ID).Scan(&currentHandle)
	if err != nil {
		if err == sql.ErrNoRows {
			// User doesn't exist, return an error
			return fmt.Errorf("user with ID %s not found", user.ID)
		}
		return err
	}

	// If the handle is changing and not empty, check for uniqueness
	if user.YoutubeChannelHandle != nil &&
		(!currentHandle.Valid || *user.YoutubeChannelHandle != currentHandle.String) {
		// Check if the new handle is already used by another user
		handleCheckQuery := `
			SELECT COUNT(*) FROM users WHERE youtube_channel_handle = $1 AND id != $2
		`
		var count int
		err = tx.QueryRow(ctx, handleCheckQuery, *user.YoutubeChannelHandle, user.ID).Scan(&count)
		if err != nil {
			return err
		}
	}

	// Use different query based on whether youtube_channel_handle is empty
	var query string
	var args []interface{}

	if user.YoutubeChannelHandle == nil || *user.YoutubeChannelHandle == "" {
		// If youtube_channel_handle is empty, set it to NULL
		query = `
			UPDATE users
			SET name = $1, picture = $2, google_tokens = $3, updated_at = $4, last_login_at = $5,
				youtube_channel_id = $6, youtube_channel_handle = NULL, given_name = $7, family_name = $8, 
				locale = $9, verified_email = $10
			WHERE id = $11
		`
		args = []interface{}{
			user.Name,
			user.Picture,
			user.GoogleTokens,
			user.UpdatedAt,
			user.LastLoginAt,
			user.YoutubeChannelID,
			user.GivenName,
			user.FamilyName,
			user.Locale,
			user.VerifiedEmail,
			user.ID,
		}
	} else {
		// If youtube_channel_handle has a value, include it
		query = `
			UPDATE users
			SET name = $1, picture = $2, google_tokens = $3, updated_at = $4, last_login_at = $5,
				youtube_channel_id = $6, youtube_channel_handle = $7, given_name = $8, family_name = $9, 
				locale = $10, verified_email = $11
			WHERE id = $12
		`
		args = []interface{}{
			user.Name,
			user.Picture,
			user.GoogleTokens,
			user.UpdatedAt,
			user.LastLoginAt,
			user.YoutubeChannelID,
			user.YoutubeChannelHandle,
			user.GivenName,
			user.FamilyName,
			user.Locale,
			user.VerifiedEmail,
			user.ID,
		}
	}

	_, err = tx.Exec(ctx, query, args...)
	if err != nil {
		return err
	}

	// Commit the transaction
	return tx.Commit(ctx)
}

// FindByID finds a user by their internal ID
func (r *UserRepository) FindByID(ctx context.Context, id string) (*models.User, error) {
	query := `
		SELECT id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
		FROM users
		WHERE id = $1
	`

	var user models.User
	err := r.pool.QueryRow(ctx, query, id).Scan(
		&user.ID,
		&user.GoogleID,
		&user.YoutubeChannelID,
		&user.YoutubeChannelHandle,
		&user.Email,
		&user.Name,
		&user.GivenName,
		&user.FamilyName,
		&user.Locale,
		&user.VerifiedEmail,
		&user.Picture,
		&user.GoogleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			// No user found with this ID, return nil without error
			return nil, nil
		}
		return nil, err
	}

	return &user, nil
}

// SaveOrUpdateUser saves a user to the database or updates them if they already exist
func (r *UserRepository) SaveOrUpdateUser(ctx context.Context, googleID, email, name, picture, tokens string) (*models.User, error) {
	// First check if a user with this Google ID already exists
	checkQuery := `
		SELECT id FROM users WHERE google_id = $1
	`
	var existingID string
	err := r.pool.QueryRow(ctx, checkQuery, googleID).Scan(&existingID)

	// If user exists, update them in a transaction
	if err == nil {
		log.Printf("User with Google ID %s exists, updating...", googleID)

		// Start a transaction for the update
		tx, err := r.pool.Begin(ctx)
		if err != nil {
			return nil, fmt.Errorf("failed to begin update transaction: %w", err)
		}
		// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
		defer tx.Rollback(ctx)

		updateQuery := `
			UPDATE users
			SET name = $1, picture = $2, google_tokens = $3, updated_at = $4, last_login_at = $5
			WHERE id = $6
			RETURNING id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
				family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
		`

		now := time.Now()

		var user models.User
		err = tx.QueryRow(ctx, updateQuery,
			name,
			picture,
			tokens,
			now,
			now,
			existingID,
		).Scan(
			&user.ID,
			&user.GoogleID,
			&user.YoutubeChannelID,
			&user.YoutubeChannelHandle,
			&user.Email,
			&user.Name,
			&user.GivenName,
			&user.FamilyName,
			&user.Locale,
			&user.VerifiedEmail,
			&user.Picture,
			&user.GoogleTokens,
			&user.CreatedAt,
			&user.UpdatedAt,
			&user.LastLoginAt,
		)

		if err != nil {
			return nil, fmt.Errorf("failed to update user: %w", err)
		}

		// Commit the transaction
		if err := tx.Commit(ctx); err != nil {
			return nil, fmt.Errorf("failed to commit update transaction: %w", err)
		}

		log.Printf("Updated user with token for Google ID: %s", googleID)
		return &user, nil
	} else if err != sql.ErrNoRows {
		// If there was an error other than "no rows", return it
		return nil, fmt.Errorf("failed to check for existing user: %w", err)
	}

	// If we get here, the user doesn't exist (sql.ErrNoRows), so insert a new one
	log.Printf("User with Google ID %s doesn't exist, creating new user", googleID)

	// Start a transaction for the insert
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin insert transaction: %w", err)
	}
	// Defer a rollback in case of error; this is a no-op if tx.Commit() is called
	defer tx.Rollback(ctx)

	// Insert new user
	now := time.Now()
	id := uuid.New().String()

	insertQuery := `
		INSERT INTO users (
			id, google_id, email, name, picture, google_tokens, created_at, updated_at, last_login_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9
		)
		RETURNING id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
	`

	var user models.User
	err = tx.QueryRow(ctx, insertQuery,
		id,
		googleID,
		email,
		name,
		picture,
		tokens,
		now,
		now,
		now,
	).Scan(
		&user.ID,
		&user.GoogleID,
		&user.YoutubeChannelID,
		&user.YoutubeChannelHandle,
		&user.Email,
		&user.Name,
		&user.GivenName,
		&user.FamilyName,
		&user.Locale,
		&user.VerifiedEmail,
		&user.Picture,
		&user.GoogleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to insert user: %w", err)
	}

	// Commit the transaction
	if err := tx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit insert transaction: %w", err)
	}

	log.Printf("Inserted new user with token for Google ID: %s", googleID)
	return &user, nil
}

// SaveOrUpdateUserWithInfo saves a user to the database or updates them if they already exist
// This version includes additional Google user info fields
func (r *UserRepository) SaveOrUpdateUserWithInfo(
	ctx context.Context,
	googleID, email, name, picture, tokens, channelID, channelHandle string,
	verifiedEmail bool,
	givenName, familyName, locale string,
) (*models.User, error) {
	// Try INSERT first in its own transaction
	log.Printf("Attempting to save or update user with Google ID: %s", googleID)

	insertTx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin insert transaction: %w", err)
	}
	// Defer a rollback for the insert transaction
	defer insertTx.Rollback(ctx)

	// First try to insert a new user
	now := time.Now()
	id := uuid.New().String()

	// Prepare insert query
	var insertQuery string
	var args []interface{}

	insertQuery = `
		INSERT INTO users (
			id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name, family_name, 
			locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15
		)
		RETURNING id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
	`
	args = []interface{}{
		id, googleID, channelID, channelHandle, email, name, givenName, familyName, locale,
		verifiedEmail, picture, tokens, now, now, now,
	}

	var user models.User
	err = insertTx.QueryRow(ctx, insertQuery, args...).Scan(
		&user.ID,
		&user.GoogleID,
		&user.YoutubeChannelID,
		&user.YoutubeChannelHandle,
		&user.Email,
		&user.Name,
		&user.GivenName,
		&user.FamilyName,
		&user.Locale,
		&user.VerifiedEmail,
		&user.Picture,
		&user.GoogleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	// If insert succeeded
	if err == nil {
		// Commit the insert transaction
		if err := insertTx.Commit(ctx); err != nil {
			return nil, fmt.Errorf("failed to commit insert transaction: %w", err)
		}

		log.Printf("Inserted new user with token and additional Google info for Google ID: %s", googleID)
		return &user, nil
	}

	// If error is not a unique violation (duplicate key), return the error
	if !strings.Contains(err.Error(), "duplicate key value") {
		return nil, fmt.Errorf("insert failed: %w", err)
	}

	// If we get here, the user already exists, so we need to update
	log.Printf("User with Google ID %s already exists, updating...", googleID)

	// Start a new transaction for the update
	updateTx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin update transaction: %w", err)
	}
	// Defer a rollback for the update transaction
	defer updateTx.Rollback(ctx)

	// Get the existing user ID
	var existingID string
	err = updateTx.QueryRow(ctx, "SELECT id FROM users WHERE google_id = $1", googleID).Scan(&existingID)
	if err != nil {
		if err == sql.ErrNoRows {
			// This should not happen since we just got a duplicate key error,
			// but handle it gracefully by trying to insert again
			return nil, fmt.Errorf("user with Google ID %s not found after duplicate key error, please retry", googleID)
		}
		return nil, fmt.Errorf("failed to get existing user ID: %w", err)
	}

	// Update the user
	updateQuery := `
		UPDATE users
		SET name = $1, picture = $2, google_tokens = $3, youtube_channel_id = $4,
			given_name = $5, family_name = $6, locale = $7, verified_email = $8,
			updated_at = $9, last_login_at = $10
		WHERE id = $11
	`

	params := []interface{}{
		name, picture, tokens, channelID, givenName, familyName, locale, verifiedEmail,
		now, now, existingID,
	}

	// Execute the update
	_, err = updateTx.Exec(ctx, updateQuery, params...)
	if err != nil {
		return nil, fmt.Errorf("failed to update user: %w", err)
	}

	// Retrieve the updated user
	selectQuery := `
		SELECT id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
		FROM users
		WHERE id = $1
	`

	err = updateTx.QueryRow(ctx, selectQuery, existingID).Scan(
		&user.ID,
		&user.GoogleID,
		&user.YoutubeChannelID,
		&user.YoutubeChannelHandle,
		&user.Email,
		&user.Name,
		&user.GivenName,
		&user.FamilyName,
		&user.Locale,
		&user.VerifiedEmail,
		&user.Picture,
		&user.GoogleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to retrieve updated user: %w", err)
	}

	// Commit the update transaction
	if err := updateTx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit update transaction: %w", err)
	}

	log.Printf("Updated user with token and additional Google info for Google ID: %s", googleID)
	return &user, nil
}

// SaveCommentAuthor saves a comment author to the users table without requiring an email
// This is specifically for YouTube comment authors where we don't have an email address
func (r *UserRepository) SaveCommentAuthor(
	ctx context.Context,
	channelID, authorName, profileImage string,
) (*models.User, error) {
	// Try to insert first
	now := time.Now()
	id := uuid.New().String()

	// Start a transaction for the insert attempt
	insertTx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin insert transaction: %w", err)
	}
	// Defer a rollback for the insert transaction
	defer insertTx.Rollback(ctx)

	insertQuery := `
		INSERT INTO users (
			id, youtube_channel_id, youtube_channel_handle, name, picture,
			verified_email, google_tokens, created_at, updated_at, last_login_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10
		)
		RETURNING id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
	`

	// Use sql.NullString for fields that might be NULL
	var user models.User
	var googleID, email, givenName, familyName, locale, googleTokens sql.NullString
	var youtubeChannelID, youtubeChannelHandle sql.NullString

	err = insertTx.QueryRow(ctx, insertQuery,
		id,
		channelID,
		channelID,
		authorName,
		profileImage,
		false, // verified_email
		"",    // google_tokens
		now,   // created_at
		now,   // updated_at
		now,   // last_login_at
	).Scan(
		&user.ID,
		&googleID,
		&youtubeChannelID,
		&youtubeChannelHandle,
		&email,
		&user.Name,
		&givenName,
		&familyName,
		&locale,
		&user.VerifiedEmail,
		&user.Picture,
		&googleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	// If insert succeeded
	if err == nil {
		// Convert NullString to pointers
		if googleID.Valid {
			user.GoogleID = googleID.String
		}
		if youtubeChannelID.Valid {
			user.YoutubeChannelID = &youtubeChannelID.String
		}
		if youtubeChannelHandle.Valid {
			user.YoutubeChannelHandle = &youtubeChannelHandle.String
		}
		if email.Valid {
			user.Email = &email.String
		}
		if givenName.Valid {
			user.GivenName = &givenName.String
		}
		if familyName.Valid {
			user.FamilyName = &familyName.String
		}
		if locale.Valid {
			user.Locale = &locale.String
		}
		if googleTokens.Valid {
			user.GoogleTokens = &googleTokens.String
		}

		// Commit the insert transaction
		if err := insertTx.Commit(ctx); err != nil {
			return nil, fmt.Errorf("failed to commit insert transaction: %w", err)
		}

		log.Printf("Inserted new comment author to users table: %s (%s)", authorName, channelID)
		return &user, nil
	}

	// If error is not a unique violation (duplicate key), return the error
	if !strings.Contains(err.Error(), "duplicate key value") {
		return nil, fmt.Errorf("failed to insert comment author: %w", err)
	}

	// If we get here, the user already exists, so we need to update
	log.Printf("User with channel ID %s already exists, updating...", channelID)

	// Start a new transaction for the update
	updateTx, err := r.pool.Begin(ctx)
	if err != nil {
		return nil, fmt.Errorf("failed to begin update transaction: %w", err)
	}
	// Defer a rollback for the update transaction
	defer updateTx.Rollback(ctx)

	updateQuery := `
		UPDATE users
		SET name = $1, picture = $2, updated_at = $3, last_login_at = $4
		WHERE youtube_channel_id = $5
		RETURNING id, google_id, youtube_channel_id, youtube_channel_handle, email, name, given_name,
			family_name, locale, verified_email, picture, google_tokens, created_at, updated_at, last_login_at
	`

	// Reset NullString variables
	googleID, email, givenName, familyName, locale, googleTokens = sql.NullString{}, sql.NullString{}, sql.NullString{}, sql.NullString{}, sql.NullString{}, sql.NullString{}
	youtubeChannelID, youtubeChannelHandle = sql.NullString{}, sql.NullString{}

	err = updateTx.QueryRow(ctx, updateQuery,
		authorName,
		profileImage,
		now, // updated_at
		now, // last_login_at
		channelID,
	).Scan(
		&user.ID,
		&googleID,
		&youtubeChannelID,
		&youtubeChannelHandle,
		&email,
		&user.Name,
		&givenName,
		&familyName,
		&locale,
		&user.VerifiedEmail,
		&user.Picture,
		&googleTokens,
		&user.CreatedAt,
		&user.UpdatedAt,
		&user.LastLoginAt,
	)

	if err != nil {
		return nil, fmt.Errorf("failed to update comment author: %w", err)
	}

	// Convert NullString to pointers
	if googleID.Valid {
		user.GoogleID = googleID.String
	}
	if youtubeChannelID.Valid {
		user.YoutubeChannelID = &youtubeChannelID.String
	}
	if youtubeChannelHandle.Valid {
		user.YoutubeChannelHandle = &youtubeChannelHandle.String
	}
	if email.Valid {
		user.Email = &email.String
	}
	if givenName.Valid {
		user.GivenName = &givenName.String
	}
	if familyName.Valid {
		user.FamilyName = &familyName.String
	}
	if locale.Valid {
		user.Locale = &locale.String
	}
	if googleTokens.Valid {
		user.GoogleTokens = &googleTokens.String
	}

	// Commit the update transaction
	if err := updateTx.Commit(ctx); err != nil {
		return nil, fmt.Errorf("failed to commit update transaction: %w", err)
	}

	log.Printf("Updated comment author in users table: %s (%s)", authorName, channelID)
	return &user, nil
}

// Close closes the database connection pool
func (r *UserRepository) Close() {
	if r.pool != nil {
		r.pool.Close()
	}
}
