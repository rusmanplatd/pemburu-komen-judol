package middleware

import (
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// RateLimiter implements a simple in-memory rate limiter
type RateLimiter struct {
	sync.Mutex
	limits        map[string][]time.Time
	requestLimit  int
	timeframeInMs int64
}

// NewRateLimiter creates a new rate limiter
func NewRateLimiter(requestLimit int, timeframeInMs int64) *RateLimiter {
	return &RateLimiter{
		limits:        make(map[string][]time.Time),
		requestLimit:  requestLimit,
		timeframeInMs: timeframeInMs,
	}
}

// RateLimit is a middleware that limits requests per user/IP
func (rl *RateLimiter) RateLimit() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Get identifier (user ID if authenticated, IP otherwise)
		var identifier string
		user, err := c.Get("user")
		if !err && user != nil {
			// Use user ID as identifier
			userObj, ok := user.(auth.User)
			if ok {
				identifier = userObj.ID
			}
		}

		if identifier == "" {
			// Fall back to IP address
			identifier = c.ClientIP()
		}

		// Check rate limit
		if rl.isLimited(identifier) {
			utils.ErrorResponse(c, 429, "Rate limit exceeded. Please try again later.")
			c.Abort()
			return
		}

		c.Next()
	}
}

// isLimited checks if the user has exceeded the rate limit
func (rl *RateLimiter) isLimited(identifier string) bool {
	rl.Lock()
	defer rl.Unlock()

	now := time.Now()
	timestamps, exists := rl.limits[identifier]

	if !exists {
		rl.limits[identifier] = []time.Time{now}
		return false
	}

	// Clean up old timestamps
	cutoff := now.Add(-time.Duration(rl.timeframeInMs) * time.Millisecond)
	newTimestamps := []time.Time{}

	for _, t := range timestamps {
		if t.After(cutoff) {
			newTimestamps = append(newTimestamps, t)
		}
	}

	// Check if the number of requests is within the limit
	if len(newTimestamps) < rl.requestLimit {
		rl.limits[identifier] = append(newTimestamps, now)
		return false
	}

	// Rate limit exceeded
	rl.limits[identifier] = newTimestamps
	return true
}
