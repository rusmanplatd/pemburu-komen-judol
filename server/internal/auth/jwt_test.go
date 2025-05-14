package auth

import (
	"os"
	"testing"
)

func TestJWTGeneration(t *testing.T) {
	// Set up test environment
	os.Setenv("JWT_SECRET", "test-secret-key")

	// Create test user
	user := User{
		ID:        "test-id",
		Email:     "test@example.com",
		Name:      "Test User",
		Picture:   "https://example.com/pic.jpg",
		TokenJSON: `{"access_token":"test-token"}`,
	}

	// Generate token
	token, err := GenerateJWT(user)
	if err != nil {
		t.Fatalf("Failed to generate JWT: %v", err)
	}

	// Validate token
	claims, err := ValidateJWT(token)
	if err != nil {
		t.Fatalf("Failed to validate JWT: %v", err)
	}

	// Check claims
	if claims.User.ID != user.ID {
		t.Errorf("Expected user ID %s, but got %s", user.ID, claims.User.ID)
	}

	if claims.User.Email != user.Email {
		t.Errorf("Expected email %s, but got %s", user.Email, claims.User.Email)
	}

	// TokenJSON should not be included in claims
	if claims.User.TokenJSON != "" {
		t.Errorf("TokenJSON should not be included in JWT claims")
	}
}
