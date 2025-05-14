package main

import (
	"log"

	serverMeta "github.com/rusman-plat-d/pemburu-komen-judol/server"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/app"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/config"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
	"go.uber.org/zap"
)

func main() {
	// Load configuration
	cfg, err := config.LoadConfig(config.EnvClient)
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Initialize logger
	logConfig := logger.ConfigFromAppConfig(cfg)
	logger.MustInit(logConfig, logger.String("version", serverMeta.Version))
	defer logger.Sync()

	// Replace standard logger with our structured logger
	log.SetOutput(zap.NewStdLog(logger.Log).Writer())

	port := cfg.Port

	// Create and configure the server
	static := app.NewStatic(port, cfg.ServerURL)
	static.RegisterRoutes()

	// Start the server (this blocks until the server exits)
	if err := static.Start(); err != nil {
		log.Fatal("Server failed to start:", err)
	}
}
