package models

import (
	"time"
)

// Video represents a YouTube video stored in our database
type Video struct {
	ID                   int        `json:"id"`
	VideoID              string     `json:"video_id"`
	ChannelID            string     `json:"channel_id"`
	Title                string     `json:"title"`
	Description          string     `json:"description"`
	ThumbnailURL         string     `json:"thumbnail_url"`
	PublishedAt          time.Time  `json:"published_at"`
	Duration             string     `json:"duration"`
	ViewCount            uint64     `json:"view_count"`
	LikeCount            uint64     `json:"like_count"`
	CommentCount         uint64     `json:"comment_count"`
	PrivacyStatus        string     `json:"privacy_status"`
	CategoryID           string     `json:"category_id"`
	Tags                 []string   `json:"tags"`
	CommentsPageToken    string     `json:"comments_page_token"`
	LastFetchAllComments *time.Time `json:"last_fetch_all_comments"`
	CreatedAt            time.Time  `json:"created_at"`
	UpdatedAt            time.Time  `json:"updated_at"`
}
