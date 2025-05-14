package services

import (
	"encoding/json"
	"sync"
	"time"
)

// CacheItem represents a cached item with expiration
type CacheItem struct {
	Value      []byte
	Expiration time.Time
}

// CacheService provides in-memory caching
type CacheService struct {
	items map[string]CacheItem
	mu    sync.RWMutex
}

// NewCacheService creates a new cache service
func NewCacheService() *CacheService {
	c := &CacheService{
		items: make(map[string]CacheItem),
	}

	// Start cleanup goroutine
	go c.cleanup()

	return c
}

// Set adds an item to the cache with a specific duration
func (c *CacheService) Set(key string, value interface{}, duration time.Duration) error {
	// Marshal the value to JSON
	bytes, err := json.Marshal(value)
	if err != nil {
		return err
	}

	c.mu.Lock()
	defer c.mu.Unlock()

	c.items[key] = CacheItem{
		Value:      bytes,
		Expiration: time.Now().Add(duration),
	}

	return nil
}

// Get retrieves an item from the cache
func (c *CacheService) Get(key string, value interface{}) bool {
	c.mu.RLock()
	item, found := c.items[key]
	c.mu.RUnlock()

	if !found {
		return false
	}

	// Check expiration
	if time.Now().After(item.Expiration) {
		c.mu.Lock()
		delete(c.items, key)
		c.mu.Unlock()
		return false
	}

	// Unmarshal into the provided value
	err := json.Unmarshal(item.Value, value)
	if err != nil {
		return false
	}

	return true
}

// Delete removes an item from the cache
func (c *CacheService) Delete(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.items, key)
}

// cleanup periodically removes expired items
func (c *CacheService) cleanup() {
	ticker := time.NewTicker(10 * time.Minute)
	defer ticker.Stop()

	for {
		<-ticker.C
		c.mu.Lock()
		now := time.Now()
		for k, v := range c.items {
			if now.After(v.Expiration) {
				delete(c.items, k)
			}
		}
		c.mu.Unlock()
	}
}
