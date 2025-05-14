package services

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"time"
)

// ResponseCacheService handles caching API responses to files
type ResponseCacheService struct {
	BasePath string
}

// NewResponseCacheService creates a new response cache service
func NewResponseCacheService(basePath string) *ResponseCacheService {
	// Create cache directory if it doesn't exist
	if err := os.MkdirAll(basePath, 0755); err != nil {
		log.Printf("Error creating cache directory: %v\n", err)
	}

	return &ResponseCacheService{
		BasePath: basePath,
	}
}

// SaveResponse saves a response to a file with timestamp
func (c *ResponseCacheService) SaveResponse(prefix string, response interface{}) error {
	timestamp := time.Now().Format("2006-01-02T15-04-05")
	filename := filepath.Join(c.BasePath, fmt.Sprintf("%s_%s.json", prefix, timestamp))

	// Create file
	file, err := os.Create(filename)
	if err != nil {
		return fmt.Errorf("error creating cache file: %w", err)
	}
	defer file.Close()

	// Marshal to JSON with indentation for readability
	data, err := json.MarshalIndent(response, "", "  ")
	if err != nil {
		return fmt.Errorf("error marshaling response: %w", err)
	}

	// Write to file
	if _, err := file.Write(data); err != nil {
		return fmt.Errorf("error writing to cache file: %w", err)
	}

	return nil
}
