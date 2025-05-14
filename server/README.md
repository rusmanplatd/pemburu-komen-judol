# Pemburu Komen Judol Backend

A Go backend service for YouTube content creators to manage and analyze their YouTube videos, shorts, and comments.

## Features

- Google OAuth integration for YouTube account access
- JWT-based authentication
- Video and shorts listing and filtering
- Detailed video statistics
- Channel analytics
- Comment management (view, add, update, delete, reply, report, moderate)
- Advanced spam detection and filtering
- Blacklisted words management
- Database persistence
- RESTful API design

## Requirements

- Go 1.24+
- PostgreSQL 14+
- Google Developer Account with YouTube Data API v3 enabled

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/rusman-plat-d/pemburu-komen-judol/server.git
   cd fp
   ```

2. Copy the example environment file and update with your credentials:
   ```bash
   cp .env.example .env
   ```

3. Set up the database:
   ```bash
   psql -U postgres -d postgres -c "CREATE DATABASE pemburu_komen_judol;"
   psql -U postgres -d pemburu_komen_judol -f migrations/001_initial_schema.sql
   ```

4. Install dependencies:
   ```bash
   go mod download
   ```

5. Build and run the application:
   ```bash
   go build -o pemburu-komen-judol ./cmd/server
   ./pemburu-komen-judol
   ```

## Google OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the YouTube Data API v3
4. Create OAuth 2.0 credentials
   - Set the authorized redirect URI to: `http://localhost:8080/api/auth/google/callback`
5. Copy the Client ID and Client Secret to your `.env` file

## API Endpoints

### Authentication
- `GET /api/auth/google/login` - Initiate Google OAuth login
- `GET /api/auth/google/callback` - OAuth callback from Google
- `GET /api/auth/logout` - Logout user
- `GET /api/auth/user` - Get current user info

### Videos
- `GET /api/videos` - Get user's YouTube videos
- `GET /api/shorts` - Get user's YouTube shorts
- `GET /api/videos/:id` - Get video details
- `GET /api/statistics` - Get channel statistics

### Comments
- `GET /api/videos/:id/comments` - Get comments for a video
- `POST /api/videos/:id/comments` - Add a comment to a video
- `PUT /api/comments/:id` - Update a comment
- `DELETE /api/comments/:id` - Delete a comment
- `POST /api/comments/:id/reply` - Reply to a comment
- `POST /api/comments/:id/report` - Report a comment
- `POST /api/comments/:id/moderate` - Moderate a comment

### Blacklist Management
- `GET /api/blacklist` - Get all blacklisted words
- `POST /api/blacklist` - Add a word to blacklist
- `PUT /api/blacklist/:id` - Update a blacklisted word
- `DELETE /api/blacklist/:id` - Delete a blacklisted word

## Architecture

### Project Structure

```
server/
├── cmd/
│   └── server/           # Application entry point
├── database/
│   └── migrations/       # SQL migrations
├── internal/
│   ├── app/              # Application initialization and configuration
│   ├── auth/             # Authentication logic
│   ├── config/           # Configuration handling
│   ├── handlers/         # HTTP request handlers
│   ├── middleware/       # HTTP middleware
│   ├── models/           # Database models
│   ├── repository/       # Data access layer
│   ├── services/         # Business logic
│   └── utils/            # Utility functions
└── youtube_data/         # Data caching and storage
```

### Core Components

#### Authentication System
- Implements OAuth 2.0 flow with Google
- JWT token generation and validation
- Secure session management

#### YouTube Service
- Integrates with YouTube Data API v3
- Manages API rate limits and quotas
- Fetches videos, comments, and channel statistics

#### Comment Management
- CRUD operations for comments
- Pagination support
- Comment reply handling

#### Spam Detection System
The spam detection system uses multiple strategies to identify potentially spam comments:

1. **Stylized Text Detection**
   - Identifies unicode characters often used to bypass filters
   - Detects mathematical alphanumeric symbols, enclosed alphanumerics, and fullwidth forms
   - Automatically adds detected stylized text to blacklist

2. **Obfuscated Text Detection**
   - Identifies text with excessive symbols or punctuation
   - Detects "leetspeak" or character substitution patterns
   - Identifies invisible characters and excessive repetition

3. **Blacklisted Words**
   - Maintains a database of blacklisted words/phrases
   - Performs case-insensitive matching
   - Allows for manual and automatic additions

4. **Similar Comment Detection**
   - Identifies comments that are duplicated across videos
   - Uses similarity threshold to catch slight variations

#### Data Persistence
- PostgreSQL database with repository pattern
- Efficient querying and transaction management
- Proper data normalization

## Docker Deployment

The application can be deployed using Docker Compose:

```bash
docker-compose up -d
```

This will:
1. Build the Go application container
2. Create and initialize the PostgreSQL database
3. Set up the network between containers
4. Configure environment variables

## Configuration Options

The following environment variables can be configured:

```
PORT=8080
DATABASE_URL=postgres://postgres:postgres@localhost:5432/pemburu_komen_judol
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
REDIRECT_URL=http://localhost:8080/api/auth/google/callback
JWT_SECRET=your_jwt_secret
```

## Frontend Integration

This backend is designed to work with a React frontend using:
- Vite
- ShadCN UI
- TailwindCSS
- Authentication flow

## Logging System

The application uses a structured logging system built on top of [zap](https://github.com/uber-go/zap) with the following features:

- **Structured Logging**: All logs are structured in JSON format by default, making them easier to parse and analyze
- **Multiple Output Channels**: Logs are sent to both stdout and log files
- **Log Rotation**: Log files are rotated daily or when they reach 1MB in size
- **Separate Error Logs**: Error-level logs are written to a separate file for easier troubleshooting
- **Configurable**: Log level, format, and rotation settings can be configured via environment variables

### Configuration

The following environment variables can be used to configure logging:

| Variable | Description | Default |
|----------|-------------|---------|
| LOG_LEVEL | Minimum log level (debug, info, warn, error, dpanic, panic, fatal) | info |
| LOG_FORMAT | Log format (json or console) | json |
| LOG_FILE | Path to the main log file | logs/app.log |
| ERROR_LOG_FILE | Path to the error log file | logs/error.log |
| LOG_MAX_SIZE | Maximum size in MB before log rotation | 1 |
| LOG_MAX_BACKUPS | Maximum number of old log files to retain | 30 |
| LOG_MAX_AGE | Maximum number of days to retain old log files | 1 |
| LOG_COMPRESS | Whether to compress rotated log files (true/false) | true |

### Usage

The logger package provides both a structured API and a simpler API:

```go
// Structured logging
logger.Info("User logged in", 
    logger.String("user_id", "123"),
    logger.String("username", "john"),
    logger.Int("login_count", 5),
)

// Error logging with stack trace
err := someFunction()
if err != nil {
    logger.Error("Operation failed", logger.Error2(err))
}

// Fatal logging (will exit the application)
logger.Fatal("Application failed to start", logger.Error2(err))

// Using the sugared logger for simpler API
logger.Sugar.Infof("User %s logged in %d times", username, count)
```

### HTTP Request Logging

The application uses a custom middleware that logs HTTP requests with the following information:

- Request method and path
- Client IP and user agent
- Response status code and size
- Request processing time
- Request body (for non-GET requests, truncated to 1000 characters)
- Any errors that occurred during request processing

## License

MIT
