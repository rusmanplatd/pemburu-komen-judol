package handlers

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/oauth2"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/config"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/models"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
)

// AuthHandler handles authentication-related requests
type AuthHandler struct {
	googleAuth *auth.GoogleOAuth
	userRepo   *repository.UserRepository
	config     *config.Config
}

// NewAuthHandler creates a new AuthHandler
func NewAuthHandler(googleAuth *auth.GoogleOAuth, userRepo *repository.UserRepository, config *config.Config) *AuthHandler {
	return &AuthHandler{
		googleAuth: googleAuth,
		userRepo:   userRepo,
		config:     config,
	}
}

// generateStateToken generates a random state token for OAuth
func generateStateToken() (string, error) {
	b := make([]byte, 32)
	_, err := rand.Read(b)
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(b), nil
}

// GoogleLogin initiates the Google OAuth flow
func (h *AuthHandler) GoogleLogin(c *gin.Context) {
	// Generate state token to prevent CSRF
	state, err := generateStateToken()
	if err != nil {
		utils.ServerErrorResponse(c, err)
		return
	}

	// Save state to cookie
	c.SetCookie("oauth_state", state, int(time.Hour.Seconds()), "/", "", false, true)

	// Redirect to Google's OAuth page
	authURL := h.googleAuth.GetAuthURL(state)
	c.Redirect(http.StatusTemporaryRedirect, authURL)
}

// GoogleCallback handles the callback from Google OAuth
func (h *AuthHandler) GoogleCallback(c *gin.Context) {
	// Get state from request and cookie
	requestState := c.Query("state")
	cookieState, err := c.Cookie("oauth_state")
	if err != nil || requestState != cookieState {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid state parameter")
		return
	}

	// Clear the state cookie
	c.SetCookie("oauth_state", "", -1, "/", "", false, true)

	// Get the authorization code
	code := c.Query("code")
	if code == "" {
		utils.ErrorResponse(c, http.StatusBadRequest, "Missing authorization code")
		return
	}

	// Exchange the code for a token
	token, err := h.googleAuth.Exchange(context.Background(), code)
	if err != nil {
		log.Printf("Error exchanging code for token: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Get user info and channel ID from Google
	userInfo, channelID, channelHandle, err := h.googleAuth.GetUserInfoWithChannel(token)
	if err != nil {
		log.Printf("Error getting user info: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Save or update user in the database with channel ID
	user, err := h.saveUser(c.Request.Context(), userInfo, token, channelID, channelHandle)
	if err != nil {
		log.Printf("Error saving user: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Check if user was returned
	if user == nil {
		log.Printf("No user returned after save operation for Google ID: %s", userInfo.ID)
		utils.ErrorResponse(c, http.StatusInternalServerError, "Failed to create or retrieve user account")
		return
	}

	// Generate JWT token
	var refreshUserEmail, refreshTokenJSON string
	if user.Email != nil {
		refreshUserEmail = *user.Email
	}
	if user.GoogleTokens != nil {
		refreshTokenJSON = *user.GoogleTokens
	}

	jwtToken, err := auth.GenerateJWT(auth.User{
		ID:        user.ID,
		Email:     refreshUserEmail,
		Name:      user.Name,
		Picture:   user.Picture,
		TokenJSON: refreshTokenJSON,
	})
	if err != nil {
		log.Printf("Error generating JWT token: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Generate refresh token
	refreshToken, err := auth.GenerateRefreshToken(user.ID)
	if err != nil {
		log.Printf("Error generating refresh token: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Redirect to frontend with token
	frontendURL := c.Query("redirect_uri")
	if frontendURL == "" {
		frontendURL = h.config.ClientURL // Default frontend URL
	}

	redirectURL := fmt.Sprintf("%s#token=%s&refresh_token=%s", frontendURL, jwtToken, refreshToken)
	c.Redirect(http.StatusTemporaryRedirect, redirectURL)
}

// RefreshToken handles token refresh requests
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	// Parse request
	var req struct {
		RefreshToken string `json:"refresh_token"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		utils.ErrorResponse(c, http.StatusBadRequest, "Invalid request")
		return
	}

	// Validate the refresh token
	userID, err := auth.ValidateRefreshToken(req.RefreshToken)
	if err != nil {
		utils.ErrorResponse(c, http.StatusUnauthorized, "Invalid refresh token")
		return
	}

	// Get the user from the database
	user, err := h.userRepo.FindByID(c.Request.Context(), userID)
	if err != nil {
		log.Printf("Error getting user: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Check if user was found
	if user == nil {
		log.Printf("User not found for refresh token: %s", userID)
		utils.ErrorResponse(c, http.StatusNotFound, "User not found")
		// Revoke the refresh token since the user doesn't exist
		auth.RevokeRefreshToken(req.RefreshToken)
		return
	}

	// Generate a new JWT token
	var refreshUserEmail, refreshTokenJSON string
	if user.Email != nil {
		refreshUserEmail = *user.Email
	}
	if user.GoogleTokens != nil {
		refreshTokenJSON = *user.GoogleTokens
	}

	jwtToken, err := auth.GenerateJWT(auth.User{
		ID:        user.ID,
		Email:     refreshUserEmail,
		Name:      user.Name,
		Picture:   user.Picture,
		TokenJSON: refreshTokenJSON,
	})
	if err != nil {
		log.Printf("Error generating JWT token: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Generate a new refresh token
	newRefreshToken, err := auth.GenerateRefreshToken(user.ID)
	if err != nil {
		log.Printf("Error generating refresh token: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Revoke the old refresh token
	auth.RevokeRefreshToken(req.RefreshToken)

	// Return the new tokens
	utils.SuccessResponse(c, gin.H{
		"token":         jwtToken,
		"refresh_token": newRefreshToken,
	})
}

// Logout handles user logout
func (h *AuthHandler) Logout(c *gin.Context) {
	// Get refresh token from request
	var req struct {
		RefreshToken string `json:"refresh_token"`
	}

	if err := c.ShouldBindJSON(&req); err == nil && req.RefreshToken != "" {
		// Revoke the refresh token if provided
		auth.RevokeRefreshToken(req.RefreshToken)
	}

	// Clear any cookies if needed
	// In a JWT-based auth system, the frontend should discard the token
	utils.SuccessResponse(c, gin.H{"message": "Successfully logged out"})
}

// GetUser returns the current user's information
func (h *AuthHandler) GetUser(c *gin.Context) {
	// Get user from context (set by auth middleware)
	user, err := auth.GetUserFromContext(c)
	if err != nil {
		utils.UnauthorizedResponse(c)
		return
	}

	// Get the full user profile from the database
	dbUser, err := h.userRepo.FindByID(c.Request.Context(), user.ID)
	if err != nil {
		log.Printf("Error fetching user from database: %v", err)
		utils.ServerErrorResponse(c, err)
		return
	}

	// Check if user was found
	if dbUser == nil {
		log.Printf("User not found in database: %s", user.ID)
		utils.ErrorResponse(c, http.StatusNotFound, "User not found")
		return
	}

	// Return user info including additional Google profile data
	utils.SuccessResponse(c, gin.H{
		"id":                 dbUser.ID,
		"youtube_channel_id": dbUser.YoutubeChannelID,
		"email":              dbUser.Email,
		"name":               dbUser.Name,
		"picture":            dbUser.Picture,
		"given_name":         dbUser.GivenName,
		"family_name":        dbUser.FamilyName,
		"locale":             dbUser.Locale,
		"verified_email":     dbUser.VerifiedEmail,
	})
}

// Save or update user with Google OAuth information
func (h *AuthHandler) saveUser(ctx context.Context, userInfo *auth.UserInfo, token *oauth2.Token, channelID, channelHandle string) (*models.User, error) {
	// Marshal token to JSON string to store in database
	tokenJSON, err := auth.TokenToJSON(token)
	if err != nil {
		return nil, fmt.Errorf("error marshaling token: %w", err)
	}

	log.Printf("Attempting to save/update user with Google ID: %s, Email: %s, Channel ID: %s",
		userInfo.ID, userInfo.Email, channelID)

	// Save or update user in database with the information we have
	user, err := h.userRepo.SaveOrUpdateUserWithInfo(
		ctx,
		userInfo.ID,
		userInfo.Email,
		userInfo.Name,
		userInfo.Picture,
		tokenJSON,
		channelID,
		channelHandle,
		userInfo.VerifiedEmail,
		userInfo.GivenName,
		userInfo.FamilyName,
		userInfo.Locale,
	)

	if err != nil {
		log.Printf("Error in SaveOrUpdateUserWithInfo: %v", err)
		return nil, err
	}

	if user == nil {
		log.Printf("SaveOrUpdateUserWithInfo returned nil user without error for Google ID: %s", userInfo.ID)
	} else {
		log.Printf("Successfully saved/updated user with ID: %s, Google ID: %s", user.ID, user.GoogleID)
	}

	return user, err
}
