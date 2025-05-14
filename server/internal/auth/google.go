package auth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"time"

	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
	"google.golang.org/api/option"
	"google.golang.org/api/youtube/v3"
)

// GoogleOAuth handles authentication with Google
type GoogleOAuth struct {
	config *oauth2.Config
}

// UserInfo contains basic user information from Google
type UserInfo struct {
	ID            string `json:"id"`
	Email         string `json:"email"`
	VerifiedEmail bool   `json:"verified_email"`
	Name          string `json:"name"`
	Picture       string `json:"picture"`
	GivenName     string `json:"given_name"`
	FamilyName    string `json:"family_name"`
	Locale        string `json:"locale"`
}

// NewGoogleOAuth creates a new GoogleOAuth instance
func NewGoogleOAuth(clientID, clientSecret, redirectURL string) *GoogleOAuth {
	config := &oauth2.Config{
		ClientID:     clientID,
		ClientSecret: clientSecret,
		RedirectURL:  redirectURL,
		Scopes: []string{
			"https://www.googleapis.com/auth/userinfo.email",
			"https://www.googleapis.com/auth/userinfo.profile",
			"https://www.googleapis.com/auth/youtube.readonly",
			"https://www.googleapis.com/auth/youtube.force-ssl", // Required for commenting features
		},
		Endpoint: google.Endpoint,
	}

	return &GoogleOAuth{
		config: config,
	}
}

// GetAuthURL returns the URL to redirect the user for authentication
func (g *GoogleOAuth) GetAuthURL(state string) string {
	return g.config.AuthCodeURL(state, oauth2.AccessTypeOffline, oauth2.ApprovalForce)
}

// Exchange exchanges the authorization code for an access token
func (g *GoogleOAuth) Exchange(ctx context.Context, code string) (*oauth2.Token, error) {
	return g.config.Exchange(ctx, code)
}

// GetUserInfo retrieves the user's information from Google
func (g *GoogleOAuth) GetUserInfo(token *oauth2.Token) (*UserInfo, error) {
	client := g.config.Client(context.Background(), token)
	resp, err := client.Get("https://www.googleapis.com/oauth2/v2/userinfo")
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("failed to get user info: %s", resp.Status)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var userInfo UserInfo
	if err := json.Unmarshal(body, &userInfo); err != nil {
		return nil, err
	}

	return &userInfo, nil
}

// GetYouTubeService creates a YouTube service client with the provided token
func (g *GoogleOAuth) GetYouTubeService(token *oauth2.Token) (*youtube.Service, error) {
	// Create a new context
	ctx := context.Background()

	// Create an OAuth2 client with the token
	oauthClient := g.config.Client(ctx, token)

	// Create the YouTube service
	service, err := youtube.NewService(ctx, option.WithHTTPClient(oauthClient))
	if err != nil {
		return nil, err
	}

	return service, nil
}

// RefreshToken refreshes the OAuth token if needed
func (g *GoogleOAuth) RefreshToken(token *oauth2.Token) (*oauth2.Token, error) {
	if !token.Valid() {
		// Create a token source using the refresh token
		tokenSource := g.config.TokenSource(context.Background(), token)

		// Get a new token
		newToken, err := tokenSource.Token()
		if err != nil {
			return nil, err
		}

		return newToken, nil
	}

	return token, nil
}

// TokenToJSON converts a token to a JSON string
func TokenToJSON(token *oauth2.Token) (string, error) {
	if token == nil {
		return "", errors.New("token is nil")
	}
	data, err := json.Marshal(token)
	if err != nil {
		return "", err
	}
	return string(data), nil
}

// TokenFromJSON converts a JSON string to a token
func TokenFromJSON(jsonStr string) (*oauth2.Token, error) {
	token := &oauth2.Token{}
	// Add a log for the raw JSON string
	log.Printf("Parsing token JSON: %s", jsonStr)
	err := json.Unmarshal([]byte(jsonStr), token)
	if err != nil {
		return nil, err
	}
	return token, nil
}

// IsTokenExpired checks if a token is expired
func IsTokenExpired(token *oauth2.Token) bool {
	if token == nil {
		return true
	}

	// Add a buffer of 5 minutes
	expiry := token.Expiry.Add(-5 * time.Minute)
	return time.Now().After(expiry)
}

// GetUserInfoWithChannel gets the user info from Google and attempts to get their YouTube channel ID
func (g *GoogleOAuth) GetUserInfoWithChannel(token *oauth2.Token) (*UserInfo, string, string, error) {
	// Get standard user info
	userInfo, err := g.GetUserInfo(token)
	if err != nil {
		return nil, "", "", err
	}

	// Try to get YouTube channel ID if we have the right scopes
	channelID := ""
	channelHandle := ""
	client := g.config.Client(context.Background(), token)

	youtubeUrl := "https://youtube.googleapis.com/youtube/v3/channels?part=id,snippet&mine=true"
	resp, err := client.Get(youtubeUrl)
	if err == nil && resp.StatusCode == http.StatusOK {
		var result struct {
			Items []struct {
				Id      string `json:"id"`
				Snippet struct {
					CustomUrl string `json:"customUrl"`
				} `json:"snippet"`
			} `json:"items"`
		}

		if err := json.NewDecoder(resp.Body).Decode(&result); err == nil {
			if len(result.Items) > 0 {
				channelID = result.Items[0].Id
				channelHandle = result.Items[0].Snippet.CustomUrl
				// If we can't get the custom URL, use the channel ID as a fallback
				if channelHandle == "" {
					channelHandle = "@" + channelID
				}
			}
		}
		resp.Body.Close()
	}

	return userInfo, channelID, channelHandle, nil
}
