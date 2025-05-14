package utils

import (
	"log"
	"time"
)

// ParseYouTubeTime parses a YouTube time string (RFC3339 format) into a time.Time value
// If parsing fails, it returns the current time and logs the error
func ParseYouTubeTime(timeStr string) time.Time {
	if timeStr == "" {
		return time.Now()
	}

	parsedTime, err := time.Parse(time.RFC3339, timeStr)
	if err != nil {
		log.Printf("Error parsing YouTube time string '%s': %v", timeStr, err)
		return time.Now()
	}

	return parsedTime
}
