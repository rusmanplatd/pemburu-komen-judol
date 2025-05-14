package app

import (
	"database/sql"
	"io"
	"io/fs"
	"net/http"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/auth"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/config"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/handlers"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/middleware"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/repository"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/services"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
)

const indexFile = "index.html"

// Server encapsulates all the dependencies and setup for the application
type Server struct {
	Config               *config.Config
	Router               *gin.Engine
	DB                   *sql.DB
	UserRepo             *repository.UserRepository
	ModeratedCommentRepo *repository.CommentRepository
	BlacklistedWordRepo  *repository.BlacklistedWordRepository
	VideoRepo            *repository.VideoRepository
	YouTubeService       services.YouTubeServiceInterface
	GoogleAuth           *auth.GoogleOAuth
	SpamDetector         *utils.SpamDetector
	MetadataHandler      *handlers.MetadataHandler
}

// NewServer creates a new application with all dependencies initialized
func NewServer(cfg *config.Config) (*Server, error) {
	// Initialize database connection
	db, err := sql.Open("postgres", cfg.DatabaseURL)
	if err != nil {
		return nil, err
	}

	if err := db.Ping(); err != nil {
		return nil, err
	}

	// Initialize repositories
	userRepo := repository.NewUserRepository(cfg.DatabaseURL)
	moderatedCommentRepo := repository.NewModeratedCommentRepository(db)
	blacklistedWordRepo := repository.NewBlacklistedWordRepository(db)
	videoRepo := repository.NewVideoRepository(db)

	// Initialize YouTube service
	youtubeService := services.NewYouTubeService()

	// Initialize spam detector with comment repository
	spamDetector := utils.NewSpamDetector(blacklistedWordRepo, moderatedCommentRepo)

	// Initialize auth service
	googleAuth := auth.NewGoogleOAuth(cfg.GoogleClientID, cfg.GoogleClientSecret, cfg.RedirectURL)

	// Initialize metadata handler
	metadataHandler := handlers.NewMetadataHandler()

	app := &Server{
		Config:               cfg,
		DB:                   db,
		UserRepo:             userRepo,
		ModeratedCommentRepo: moderatedCommentRepo,
		BlacklistedWordRepo:  blacklistedWordRepo,
		VideoRepo:            videoRepo,
		YouTubeService:       youtubeService,
		GoogleAuth:           googleAuth,
		SpamDetector:         spamDetector,
		MetadataHandler:      metadataHandler,
	}

	return app, nil
}

// SetupRouter initializes and configures the Gin router with all routes
func (a *Server) SetupRouter() *gin.Engine {
	// Initialize handlers
	authHandler := handlers.NewAuthHandler(a.GoogleAuth, a.UserRepo, a.Config)
	videosHandler := handlers.NewVideosHandler(a.YouTubeService, a.VideoRepo, a.UserRepo, a.ModeratedCommentRepo, a.SpamDetector)
	commentsHandler := handlers.NewCommentsHandler(a.YouTubeService, a.ModeratedCommentRepo, a.SpamDetector, a.UserRepo, a.VideoRepo)
	blacklistedWordsHandler := handlers.NewBlacklistedWordsHandler(a.BlacklistedWordRepo)
	healthHandler := handlers.NewHealthHandler()

	// Start the comment processing queue
	if videosHandler.GetCommentsHelper() != nil {
		videosHandler.GetCommentsHelper().StartProcessing()
		logger.Info("Started comment processing queue")
	}

	// Initialize and run the batch comment updater
	batchUpdater := utils.NewBatchCommentUpdater(a.DB, a.ModeratedCommentRepo, a.SpamDetector)
	batchUpdater.RunSimilarityBatchUpdate()
	logger.Info("Started batch comment similarity update process")

	// Set up Gin router
	router := gin.New()

	// Use our custom logger middleware
	router.Use(middleware.Logger())
	router.Use(gin.Recovery())

	// Configure CORS
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{a.Config.ClientURL},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Add rate limiting
	rateLimiter := middleware.NewRateLimiter(100, 60000) // 100 requests per minute
	router.Use(rateLimiter.RateLimit())

	// Add token refresh middleware
	router.Use(middleware.TokenRefreshMiddleware(a.GoogleAuth, a.UserRepo))

	a.registerRoutes(
		router,
		healthHandler,
		authHandler,
		videosHandler,
		commentsHandler,
		blacklistedWordsHandler,
	)

	a.Router = router
	return router
}

// SetupStatic configures the router to serve static files and handle SPA routing
func SetupStatic(router *gin.Engine) error {
	// Create a file system from the embedded files
	buildFS, err := fs.Sub(reactBuild, "public")
	if err != nil {
		return err
	}

	// Create static file server
	fileServer := http.FileServer(http.FS(buildFS))

	// Handle all non-API routes with the SPA handler
	router.NoRoute(func(c *gin.Context) {
		// Skip handling for API routes
		if strings.HasPrefix(c.Request.URL.Path, "/api/") {
			c.Next()
			return
		}

		// Try to serve the requested file first
		path := strings.TrimPrefix(c.Request.URL.Path, "/")
		if path == "" {
			path = indexFile
		}

		// Check if file exists and is not a directory
		f, err := buildFS.Open(path)
		if err == nil {
			stat, err := f.Stat()
			f.Close()

			if err == nil && !stat.IsDir() {
				// File exists and is not a directory, serve it
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}

		// File doesn't exist or is a directory, serve index.html
		index, err := buildFS.Open(indexFile)
		if err != nil {
			c.Status(http.StatusNotFound)
			return
		}
		defer index.Close()

		c.Writer.Header().Set("Content-Type", "text/html")
		http.ServeContent(c.Writer, c.Request, indexFile, time.Time{}, index.(io.ReadSeeker))
	})

	return nil
}

// registerRoutes adds all API routes to the router
func (a *Server) registerRoutes(
	router *gin.Engine,
	healthHandler *handlers.HealthHandler,
	authHandler *handlers.AuthHandler,
	videosHandler *handlers.VideosHandler,
	commentsHandler *handlers.CommentsHandler,
	blacklistedWordsHandler *handlers.BlacklistedWordsHandler,
) {
	// Health check routes
	router.GET("/health", healthHandler.Check)
	router.GET("/readiness", healthHandler.ReadinessCheck)
	router.GET("/api/metadata", a.MetadataHandler.GetMetadata)

	// Auth routes
	router.GET("/api/auth/google/login", authHandler.GoogleLogin)
	router.GET("/api/auth/google/callback", authHandler.GoogleCallback)
	router.GET("/api/auth/logout", authHandler.Logout)
	router.POST("/api/auth/logout", authHandler.Logout)
	router.POST("/api/auth/refresh", authHandler.RefreshToken)
	router.GET("/api/auth/user", auth.AuthMiddleware(), authHandler.GetUser)

	// Video routes
	router.GET("/api/videos", auth.AuthMiddleware(), videosHandler.GetVideos)
	router.GET("/api/videos/by-channel", auth.AuthMiddleware(), videosHandler.GetVideosByChannel)
	router.GET("/api/videos/:id", auth.AuthMiddleware(), videosHandler.GetVideoDetails)
	router.GET("/api/shorts", auth.AuthMiddleware(), videosHandler.GetShorts)
	router.GET("/api/statistics", auth.AuthMiddleware(), videosHandler.GetChannelStatistics)
	router.POST("/api/videos/process-all", auth.AuthMiddleware(), videosHandler.FetchAllVideosAndProcessComments)

	// Comment routes
	router.GET("/api/videos/:id/comments", auth.AuthMiddleware(), commentsHandler.GetComments)
	router.POST("/api/videos/:id/comments", auth.AuthMiddleware(), commentsHandler.AddComment)
	router.PUT("/api/comments/:id", auth.AuthMiddleware(), commentsHandler.UpdateComment)
	router.DELETE("/api/comments/:id", auth.AuthMiddleware(), commentsHandler.DeleteComment)
	router.GET("/api/comments", auth.AuthMiddleware(), commentsHandler.GetModeratedComments)
	router.GET("/api/comments/:id", auth.AuthMiddleware(), commentsHandler.GetModeratedCommentByID)
	router.GET("/api/comments/:id/replies", auth.AuthMiddleware(), commentsHandler.GetCommentReplies)
	router.POST("/api/comments/:id/reply", auth.AuthMiddleware(), commentsHandler.ReplyToComment)
	router.POST("/api/comments/:id/report", auth.AuthMiddleware(), commentsHandler.ReportComment)
	router.POST("/api/comments/:id/moderate", auth.AuthMiddleware(), commentsHandler.ModerateComment)
	router.POST("/api/comments/bulk-moderate", auth.AuthMiddleware(), commentsHandler.ModerateCommentsBulk)
	router.GET("/api/channels", auth.AuthMiddleware(), commentsHandler.GetChannels)
	router.POST("/api/comments/similarity-update", auth.AuthMiddleware(), commentsHandler.RunSimilarityUpdate)

	// Blacklisted words routes
	router.GET("/api/blacklisted-words", auth.AuthMiddleware(), blacklistedWordsHandler.GetBlacklistedWords)
	router.GET("/api/blacklisted-words/:id", auth.AuthMiddleware(), blacklistedWordsHandler.GetBlacklistedWordByID)
	router.POST("/api/blacklisted-words", auth.AuthMiddleware(), blacklistedWordsHandler.CreateBlacklistedWord)
	router.PUT("/api/blacklisted-words/:id", auth.AuthMiddleware(), blacklistedWordsHandler.UpdateBlacklistedWord)
	router.DELETE("/api/blacklisted-words/:id", auth.AuthMiddleware(), blacklistedWordsHandler.DeleteBlacklistedWord)

	// Config routes
	router.GET("/api/config.json", func(c *gin.Context) {
		c.JSON(200, map[string]string{
			"apiUrl": a.Config.ServerURL,
		})
	})

}

// Run starts the HTTP server
func (a *Server) Run() error {
	logger.Info("Server starting",
		logger.String("port", a.Config.Port),
		logger.String("environment", gin.Mode()),
	)
	return a.Router.Run(":" + a.Config.Port)
}

// Close cleans up resources when the server is shutting down
func (a *Server) Close() error {
	if a.DB != nil {
		return a.DB.Close()
	}
	return nil
}
