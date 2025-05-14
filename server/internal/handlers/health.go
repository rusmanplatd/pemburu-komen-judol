package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// HealthHandler provides health check endpoints
type HealthHandler struct{}

// NewHealthHandler creates a new HealthHandler
func NewHealthHandler() *HealthHandler {
	return &HealthHandler{}
}

// Check returns a 200 OK if the service is running
func (h *HealthHandler) Check(c *gin.Context) {
	utils.SuccessResponse(c, gin.H{
		"status":  "ok",
		"message": "Service is running",
	})
}

// ReadinessCheck checks if the service is ready to accept requests
func (h *HealthHandler) ReadinessCheck(c *gin.Context) {
	// In a more advanced implementation, you might check:
	// - Database connectivity
	// - External service availability
	// - Memory usage

	utils.SuccessResponse(c, gin.H{
		"status":  "ok",
		"message": "Service is ready",
	})
}
