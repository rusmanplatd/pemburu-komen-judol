package models

import "time"

// Comment represents a comment that has been moderated
type Comment struct {
	ID                 int       `json:"id"`
	VideoChannelID     string    `json:"video_channel_id,omitempty"`
	VideoID            string    `json:"video_id"`
	AuthorChannelID    string    `json:"author_channel_id,omitempty"`
	AuthorName         string    `json:"author_name,omitempty"`
	AuthorProfileImage string    `json:"author_profile_image,omitempty"`
	CommentID          string    `json:"comment_id"`
	CommentText        string    `json:"comment_text"`
	CommentDisplay     string    `json:"comment_display"`
	ModerationStatus   string    `json:"moderation_status"`
	IsSpam             bool      `json:"is_spam"`
	IsStylizedText     bool      `json:"is_stylized_text"`
	IsObfuscatedText   bool      `json:"is_obfuscated_text"`
	IsBlacklistedWords bool      `json:"is_blacklisted_words"`
	IsSimilar          bool      `json:"is_similar"`
	ModeratedAt        time.Time `json:"moderated_at"`
	PublishedAt        time.Time `json:"published_at"`
}

// CommentFilter represents filter parameters for moderated comments
type CommentFilter struct {
	VideoID            string `form:"video_id"`
	ChannelID          string `form:"channel_id"`
	ModerationStatus   string `form:"moderation_status"`
	IsSpam             *bool  `form:"is_spam"`
	IsSimilar          *bool  `form:"is_similar"`
	IsStylizedText     *bool  `form:"is_stylized_text"`
	IsObfuscatedText   *bool  `form:"is_obfuscated_text"`
	IsBlacklistedWords *bool  `form:"is_blacklisted_words"`
	Keyword            string `form:"keyword"`
	StartDate          string `form:"start_date"`
	EndDate            string `form:"end_date"`
	Page               int    `form:"page,default=1"`
	PageSize           int    `form:"page_size,default=20"`
}
