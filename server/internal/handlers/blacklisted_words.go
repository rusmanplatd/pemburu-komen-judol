package handlers

import (
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// BlacklistedWordsHandler handles requests related to blacklisted words
type BlacklistedWordsHandler struct {
	blacklistedWordRepo *repository.BlacklistedWordRepository
}

// NewBlacklistedWordsHandler creates a new BlacklistedWordsHandler
func NewBlacklistedWordsHandler(blacklistedWordRepo *repository.BlacklistedWordRepository) *BlacklistedWordsHandler {
	return &BlacklistedWordsHandler{
		blacklistedWordRepo: blacklistedWordRepo,
	}
}

// GetBlacklistedWords retrieves blacklisted words with optional filtering
func (h *BlacklistedWordsHandler) GetBlacklistedWords(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse filter parameters
	var filter models.BlacklistedWordFilter
	if err := c.ShouldBindQuery(&filter); err != nil {
		utils.ValidationErrorResponse(c, "Invalid filter parameters: "+err.Error())
		return
	}

	// Get blacklisted words
	words, total, err := h.blacklistedWordRepo.GetAll(c.Request.Context(), filter)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Calculate pagination metadata
	meta := map[string]interface{}{
		"total":     total,
		"page":      filter.Page,
		"page_size": filter.PageSize,
		"pages":     (total + filter.PageSize - 1) / filter.PageSize,
	}

	utils.SuccessResponseWithMeta(c, words, meta)
}

// GetBlacklistedWordByID retrieves a specific blacklisted word by ID
func (h *BlacklistedWordsHandler) GetBlacklistedWordByID(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get word ID from URL parameter
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		utils.ValidationErrorResponse(c, "Invalid word ID")
		return
	}

	// Get the blacklisted word
	word, err := h.blacklistedWordRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	if word == nil {
		utils.NotFoundResponse(c, "Blacklisted word not found")
		return
	}

	utils.SuccessResponse(c, word)
}

// CreateBlacklistedWord adds a new blacklisted word
func (h *BlacklistedWordsHandler) CreateBlacklistedWord(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Parse request body
	var request struct {
		Word        string `json:"word" binding:"required"`
		Description string `json:"description"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Create the blacklisted word
	word := &models.BlacklistedWord{
		Word:        request.Word,
		Description: request.Description,
		CreatedBy:   user.ID,
	}

	id, err := h.blacklistedWordRepo.Create(c.Request.Context(), word)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Get the created word
	createdWord, err := h.blacklistedWordRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, createdWord)
}

// UpdateBlacklistedWord updates an existing blacklisted word
func (h *BlacklistedWordsHandler) UpdateBlacklistedWord(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get word ID from URL parameter
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		utils.ValidationErrorResponse(c, "Invalid word ID")
		return
	}

	// Get the existing word
	existingWord, err := h.blacklistedWordRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	if existingWord == nil {
		utils.NotFoundResponse(c, "Blacklisted word not found")
		return
	}

	// Parse request body
	var request struct {
		Word        string `json:"word" binding:"required"`
		Description string `json:"description"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		utils.ValidationErrorResponse(c, "Invalid request body: "+err.Error())
		return
	}

	// Update the word
	existingWord.Word = request.Word
	existingWord.Description = request.Description

	err = h.blacklistedWordRepo.Update(c.Request.Context(), existingWord)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, existingWord)
}

// DeleteBlacklistedWord deletes a blacklisted word
func (h *BlacklistedWordsHandler) DeleteBlacklistedWord(c *gin.Context) {
	// Get user from context (set by auth middleware)
	_, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get word ID from URL parameter
	idStr := c.Param("id")
	id, err := strconv.Atoi(idStr)
	if err != nil {
		utils.ValidationErrorResponse(c, "Invalid word ID")
		return
	}

	// Get the existing word
	existingWord, err := h.blacklistedWordRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	if existingWord == nil {
		utils.NotFoundResponse(c, "Blacklisted word not found")
		return
	}

	// Delete the word
	err = h.blacklistedWordRepo.Delete(c.Request.Context(), id)
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	utils.SuccessResponse(c, gin.H{"message": "Blacklisted word deleted successfully"})
}
