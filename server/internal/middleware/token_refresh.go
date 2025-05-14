package middleware

import (
	"context"
	"log"

	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
)

// TokenRefreshMiddleware refreshes expired OAuth tokens
func TokenRefreshMiddleware(googleAuth *auth.GoogleOAuth, userRepo *repository.UserRepository) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Only check tokens after auth middleware has run
		user, err := auth.GetUserFromContext(c)
		if err != nil {
			// User not authenticated yet, skip
			c.Next()
			return
		}

		// Parse the token
		token, err := auth.TokenFromJSON(user.TokenJSON)
		if err != nil {
			log.Printf("Failed to parse token: %v", err)
			c.Next()
			return
		}

		// Check if token is about to expire
		if auth.IsTokenExpired(token) {
			// Attempt to refresh the token
			newToken, err := googleAuth.RefreshToken(token)
			if err != nil {
				log.Printf("Failed to refresh token: %v", err)
				c.Next()
				return
			}

			// Convert new token to JSON
			newTokenJSON, err := auth.TokenToJSON(newToken)
			if err != nil {
				log.Printf("Failed to convert new token to JSON: %v", err)
				c.Next()
				return
			}

			// Retrieve the user from the database first to get their googleID
			dbUser, err := userRepo.FindByID(context.Background(), user.ID)
			if err != nil {
				log.Printf("Failed to find user by ID: %v", err)
				c.Next()
				return
			}

			// Update the user's tokens
			var email string
			if dbUser.Email != nil {
				email = *dbUser.Email
			}

			updatedUser, err := userRepo.SaveOrUpdateUser(
				c.Request.Context(),
				dbUser.GoogleID,
				email,
				dbUser.Name,
				dbUser.Picture,
				newTokenJSON,
			)
			if err != nil {
				log.Printf("Error updating user tokens: %v", err)
				c.Next()
				return
			}

			// Update the token in the context
			var userEmail, tokenJSON string
			if updatedUser.Email != nil {
				userEmail = *updatedUser.Email
			}
			if updatedUser.GoogleTokens != nil {
				tokenJSON = *updatedUser.GoogleTokens
			}

			newUser := auth.User{
				ID:        updatedUser.ID,
				Email:     userEmail,
				Name:      updatedUser.Name,
				Picture:   updatedUser.Picture,
				TokenJSON: tokenJSON,
			}

			// Update user in context with new token
			c.Set("user", newUser)
		}

		c.Next()
	}
}
