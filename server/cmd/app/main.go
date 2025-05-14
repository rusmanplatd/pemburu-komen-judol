package main

import (
	"log"

	"github.com/rusman-plat-d/pemburu-komen-judol/server"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/database"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/app"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/config"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
	"go.uber.org/zap"
)

func main() {
	// Load configuration
	cfg, err := config.LoadConfig(config.EnvServer)
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Initialize logger
	logConfig := logger.ConfigFromAppConfig(cfg)
	logger.MustInit(logConfig, logger.String("version", server.Version))
	defer logger.Sync()

	// Replace standard logger with our structured logger
	log.SetOutput(zap.NewStdLog(logger.Log).Writer())

	// Connect to database
	db, err := database.NewMigration(cfg)
	if err != nil {
		logger.Fatal("Could not connect to database", logger.Error2(err))
	}
	defer db.Close()
	logger.Info("Successfully connected to database")

	// Run migrations
	if err := database.RunMigrations(db.DB); err != nil {
		logger.Fatal("Migration failed", logger.Error2(err))
	}
	logger.Info("Database migration successful")

	// Create and configure the api
	api, err := app.NewServer(cfg)
	if err != nil {
		logger.Fatal("Failed to initialize application", logger.Error2(err))
	}

	// Setup the router with all routes
	api.SetupRouter()

	// Setup static file serving for SPA
	if err := app.SetupStatic(api.Router); err != nil {
		logger.Fatal("Failed to setup static files", logger.Error2(err))
	}

	// Start the server
	if err := api.Run(); err != nil {
		logger.Fatal("Failed to start server", logger.Error2(err))
	}
}
