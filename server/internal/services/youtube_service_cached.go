package services

import (
	"context"
	"fmt"
	"time"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"google.golang.org/api/youtube/v3"
)

// CachedYouTubeService adds caching to the YouTube service
type CachedYouTubeService struct {
	youtubeService *YouTubeService
	cacheService   *CacheService
	cacheDuration  time.Duration
}

// NewCachedYouTubeService creates a new cached YouTube service
func NewCachedYouTubeService(youtubeService *YouTubeService, cacheService *CacheService) *CachedYouTubeService {
	return &CachedYouTubeService{
		youtubeService: youtubeService,
		cacheService:   cacheService,
		cacheDuration:  15 * time.Minute, // Cache for 15 minutes by default
	}
}

// GetVideos retrieves videos with caching
func (s *CachedYouTubeService) GetVideos(ctx context.Context, tokenJSON string, pageToken string, maxResults int64) (*youtube.VideoListResponse, string, error) {
	cacheKey := fmt.Sprintf("videos:%s:%s:%d", getUserHash(tokenJSON), pageToken, maxResults)

	// Use pointers for cacheResult
	cacheResult := struct {
		Response      *youtube.VideoListResponse
		NextPageToken string
	}{}

	if s.cacheService.Get(cacheKey, &cacheResult) {
		return cacheResult.Response, cacheResult.NextPageToken, nil
	}

	// Not in cache, call the API
	videosResponse, nextPageToken, err := s.youtubeService.GetVideos(ctx, tokenJSON, pageToken, maxResults)
	if err != nil {
		return nil, "", err
	}

	// Store in cache
	cacheResult = struct {
		Response      *youtube.VideoListResponse
		NextPageToken string
	}{
		Response:      videosResponse, // videosResponse is already a pointer
		NextPageToken: nextPageToken,
	}

	s.cacheService.Set(cacheKey, cacheResult, s.cacheDuration)

	return videosResponse, nextPageToken, nil
}

// GetChannelStatistics retrieves channel statistics with caching
func (s *CachedYouTubeService) GetChannelStatistics(ctx context.Context, tokenJSON string) (*models.ChannelStats, error) {
	cacheKey := fmt.Sprintf("channel_stats:%s", getUserHash(tokenJSON))

	var stats *models.ChannelStats

	// Try to get from cache with a shorter duration (5 minutes)
	if s.cacheService.Get(cacheKey, &stats) {
		return stats, nil
	}

	// Not in cache, call the API
	stats, err := s.youtubeService.GetChannelStatistics(ctx, tokenJSON)
	if err != nil {
		return nil, err
	}

	// Store in cache
	s.cacheService.Set(cacheKey, stats, 5*time.Minute)

	return stats, nil
}

// Helper to create a user hash for caching without exposing tokens
func getUserHash(tokenJSON string) string {
	// Create a hash of the token to identify the user without storing the token
	// This is a simple implementation - in production, use a proper hashing function
	hash := uint32(0)
	for i := 0; i < len(tokenJSON); i++ {
		hash = hash*31 + uint32(tokenJSON[i])
	}
	return fmt.Sprintf("%d", hash)
}
