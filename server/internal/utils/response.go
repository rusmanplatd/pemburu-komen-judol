package utils

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// ResponseData wraps the data for standard API responses
type ResponseData struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Meta    interface{} `json:"meta,omitempty"`
}

// SuccessResponse returns a success response with data
func SuccessResponse(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, ResponseData{
		Success: true,
		Data:    data,
	})
}

// SuccessResponseWithMeta returns a success response with data and metadata
func SuccessResponseWithMeta(c *gin.Context, data interface{}, meta interface{}) {
	c.JSON(http.StatusOK, ResponseData{
		Success: true,
		Data:    data,
		Meta:    meta,
	})
}

// ErrorResponse returns an error response
func ErrorResponse(c *gin.Context, statusCode int, message string) {
	c.JSON(statusCode, ResponseData{
		Success: false,
		Error:   message,
	})
}

// ValidationErrorResponse returns a validation error response
func ValidationErrorResponse(c *gin.Context, message string) {
	ErrorResponse(c, http.StatusBadRequest, message)
}

// ServerErrorResponse returns a server error response
func ServerErrorResponse(c *gin.Context, err error) {
	ErrorResponse(c, http.StatusInternalServerError, err.Error())
}

// UnauthorizedResponse returns an unauthorized error response
func UnauthorizedResponse(c *gin.Context) {
	ErrorResponse(c, http.StatusUnauthorized, "Unauthorized access")
}

// NotFoundResponse returns a not found error response
func NotFoundResponse(c *gin.Context, message string) {
	ErrorResponse(c, http.StatusNotFound, message)
}

// ForbiddenResponse returns a forbidden error response
func ForbiddenResponse(c *gin.Context) {
	ErrorResponse(c, http.StatusForbidden, "Access forbidden")
}

// PaginationMeta contains metadata for paginated responses
type PaginationMeta struct {
	TotalItems  int `json:"totalItems"`
	ItemCount   int `json:"itemCount"`
	ItemsPerPage int `json:"itemsPerPage"`
	TotalPages  int `json:"totalPages"`
	CurrentPage int `json:"currentPage"`
}

// NewPaginationMeta creates pagination metadata
func NewPaginationMeta(totalItems, itemsPerPage, currentPage, itemCount int) PaginationMeta {
	totalPages := (totalItems + itemsPerPage - 1) / itemsPerPage // Ceiling division
	if totalPages == 0 {
		totalPages = 1
	}

	return PaginationMeta{
		TotalItems:   totalItems,
		ItemCount:    itemCount,
		ItemsPerPage: itemsPerPage,
		TotalPages:   totalPages,
		CurrentPage:  currentPage,
	}
}