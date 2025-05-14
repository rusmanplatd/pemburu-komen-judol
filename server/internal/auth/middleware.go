package auth

import (
	"errors"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
)

// User represents user data stored in JWT claims
type User struct {
	ID      string `json:"id"`
	Email   string `json:"email"`
	Name    string `json:"name"`
	Picture string `json:"picture"`
	// TokenJSON string `json:"-"` // OAuth token stored as JSON, but not included in JWT
	TokenJSON string `json:"tokenJSON"` // dev only, dont use in production
}

// JWTClaims represents the claims in the JWT
type JWTClaims struct {
	User User `json:"user"`
	jwt.RegisteredClaims
}

// RefreshToken structure for storing refresh token info
type RefreshToken struct {
	Token     string    `json:"token"`
	UserID    string    `json:"user_id"`
	ExpiresAt time.Time `json:"expires_at"`
}

// Store for refresh tokens - in production this should be in Redis or a database
var refreshTokens = make(map[string]RefreshToken)

// GenerateJWT generates a JWT access token for the user
func GenerateJWT(user User) (string, error) {
	// Check for empty TokenJSON
	if user.TokenJSON == "" {
		return "", errors.New("cannot generate JWT with empty TokenJSON")
	}

	// Create JWT claims
	claims := JWTClaims{
		User: user,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(1 * time.Hour)), // Token expires in 1 hour
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			NotBefore: jwt.NewNumericDate(time.Now()),
		},
	}

	// Create token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	// Sign token with secret key
	tokenString, err := token.SignedString([]byte(os.Getenv("JWT_SECRET")))
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

// GenerateRefreshToken generates a refresh token for the user
func GenerateRefreshToken(userID string) (string, error) {
	// Generate a random token
	tokenString := uuid.New().String()

	// Set expiration time (30 days)
	expiresAt := time.Now().Add(30 * 24 * time.Hour)

	// Store the refresh token
	refreshTokens[tokenString] = RefreshToken{
		Token:     tokenString,
		UserID:    userID,
		ExpiresAt: expiresAt,
	}

	return tokenString, nil
}

// ValidateRefreshToken validates a refresh token
func ValidateRefreshToken(tokenString string) (string, error) {
	// Get the refresh token
	token, exists := refreshTokens[tokenString]
	if !exists {
		return "", errors.New("invalid refresh token")
	}

	// Check if token is expired
	if token.ExpiresAt.Before(time.Now()) {
		// Remove expired token
		delete(refreshTokens, tokenString)
		return "", errors.New("refresh token expired")
	}

	return token.UserID, nil
}

// RevokeRefreshToken invalidates a refresh token
func RevokeRefreshToken(tokenString string) {
	delete(refreshTokens, tokenString)
}

// ValidateJWT validates a JWT token and returns the claims
func ValidateJWT(tokenString string) (*JWTClaims, error) {
	// Parse token
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		// Validate signing method
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(os.Getenv("JWT_SECRET")), nil
	})

	if err != nil {
		return nil, err
	}

	// Validate token and return claims
	if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("invalid token")
}

// AuthMiddleware is a Gin middleware that authenticates requests
func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Get Authorization header
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			log.Printf("Request missing Authorization header from %s", c.ClientIP())
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Authorization header required"})
			c.Abort()
			return
		}

		// Extract token from header
		tokenParts := strings.Split(authHeader, " ")
		if len(tokenParts) != 2 || tokenParts[0] != "Bearer" {
			log.Printf("Invalid authorization format: %s", authHeader)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid authorization header format"})
			c.Abort()
			return
		}

		// Validate token
		claims, err := ValidateJWT(tokenParts[1])
		if err != nil {
			log.Printf("Invalid token: %v", err)
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid or expired token"})
			c.Abort()
			return
		}

		// Log successful authentication
		log.Printf("Authenticated user: %s", claims.User.Email)

		// Check if TokenJSON is empty
		if claims.User.TokenJSON == "" {
			log.Printf("WARNING: Empty TokenJSON for user %s", claims.User.ID)
		}

		// Set user in context
		c.Set("user", claims.User)
		c.Next()
	}
}

// GetUserFromContext retrieves the user from the Gin context
func GetUserFromContext(c *gin.Context) (*User, error) {
	userValue, exists := c.Get("user")
	if !exists {
		return nil, errors.New("user not found in context")
	}

	user, ok := userValue.(User)
	if !ok {
		return nil, errors.New("user in context has invalid type")
	}

	// Check if TokenJSON is empty and log a warning
	if user.TokenJSON == "" {
		log.Printf("Warning: Empty TokenJSON for user %s", user.ID)
		return nil, errors.New("missing OAuth token - please re-authenticate")
	}

	return &user, nil
}
