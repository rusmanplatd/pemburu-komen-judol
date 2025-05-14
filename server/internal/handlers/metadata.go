package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server"
)

// MetadataHandler handles requests for application metadata
type MetadataHandler struct{}

// NewMetadataHandler creates a new metadata handler
func NewMetadataHandler() *MetadataHandler {
	return &MetadataHandler{}
}

// GetMetadata returns application metadata and version information
func (h *MetadataHandler) GetMetadata(c *gin.Context) {
	metadata := server.GetMetadata()
	c.JSON(200, metadata)
}
