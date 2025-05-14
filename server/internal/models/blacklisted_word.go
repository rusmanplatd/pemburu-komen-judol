package models

import "time"

// BlacklistedWord represents a word that is blacklisted for spam detection
type BlacklistedWord struct {
	ID          int       `json:"id"`
	Word        string    `json:"word"`
	Description string    `json:"description,omitempty"`
	CreatedBy   string    `json:"created_by"`
	CreatedAt   time.Time `json:"created_at"`
}

// BlacklistedWordFilter represents filter parameters for blacklisted words
type BlacklistedWordFilter struct {
	Word     string `form:"word"`
	Page     int    `form:"page,default=1"`
	PageSize int    `form:"page_size,default=20"`
}
