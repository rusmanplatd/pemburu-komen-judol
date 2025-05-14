package models

import (
	"time"

	"github.com/google/uuid"
)

// User represents a user in the database
type User struct {
	ID                   string    `json:"id" db:"id"`
	GoogleID             string    `json:"google_id" db:"google_id"`
	YoutubeChannelID     *string   `json:"youtube_channel_id,omitempty" db:"youtube_channel_id"`
	YoutubeChannelHandle *string   `json:"youtube_channel_handle,omitempty" db:"youtube_channel_handle"`
	Email                *string   `json:"email,omitempty" db:"email"`
	Name                 string    `json:"name" db:"name"`
	GivenName            *string   `json:"given_name,omitempty" db:"given_name"`
	FamilyName           *string   `json:"family_name,omitempty" db:"family_name"`
	Locale               *string   `json:"locale,omitempty" db:"locale"`
	VerifiedEmail        bool      `json:"verified_email" db:"verified_email"`
	Picture              string    `json:"picture" db:"picture"`
	GoogleTokens         *string   `json:"google_tokens,omitempty" db:"google_tokens"`
	CreatedAt            time.Time `json:"created_at" db:"created_at"`
	UpdatedAt            time.Time `json:"updated_at" db:"updated_at"`
	LastLoginAt          time.Time `json:"last_login_at" db:"last_login_at"`
}

// NewUser creates a new user
func NewUser(googleID, email, name, picture, tokens string) *User {
	now := time.Now()
	emailPtr := email
	tokensPtr := tokens
	return &User{
		ID:           uuid.New().String(),
		GoogleID:     googleID,
		Email:        &emailPtr,
		Name:         name,
		Picture:      picture,
		GoogleTokens: &tokensPtr,
		CreatedAt:    now,
		UpdatedAt:    now,
		LastLoginAt:  now,
	}
}

// UpdateLogin updates the user's login information
func (u *User) UpdateLogin(name, picture, tokens string) {
	u.Name = name
	u.Picture = picture
	tokensPtr := tokens
	u.GoogleTokens = &tokensPtr
	u.LastLoginAt = time.Now()
	u.UpdatedAt = time.Now()
}
