package config

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
)

// Environment represents the application environment type
type Environment string

const (
	EnvClient Environment = "client"
	EnvServer Environment = "server"
)

// Config holds the application configuration
type Config struct {
	Port               string
	ClientPort         string
	ClientURL          string
	ServerPort         string
	ServerURL          string
	DatabaseURL        string
	GoogleClientID     string
	GoogleClientSecret string
	RedirectURL        string
	JWTSecret          string

	// Logging configuration
	LogLevel      string
	LogFormat     string
	LogFile       string
	ErrorLogFile  string
	LogMaxSize    int
	LogMaxBackups int
	LogMaxAge     int
	LogCompress   bool
}

// LoadConfig loads configuration from environment variables
func LoadConfig(env Environment) (*Config, error) {
	// Load .env file if it exists
	_ = godotenv.Load()

	// Check for required environment variables
	requiredEnvVars := []string{}
	switch env {
	case EnvClient:
		requiredEnvVars = append(
			requiredEnvVars,
			"PORT",
			"CLIENT_PORT",
			"CLIENT_URL",
			"SERVER_PORT",
			"SERVER_URL",
		)
	case EnvServer:
		requiredEnvVars = append(
			requiredEnvVars,
			"PORT",
			"CLIENT_PORT",
			"CLIENT_URL",
			"SERVER_PORT",
			"SERVER_URL",
			"DATABASE_URL",
			"GOOGLE_CLIENT_ID",
			"GOOGLE_CLIENT_SECRET",
			"REDIRECT_URL",
			"JWT_SECRET",
		)
	default:
		return nil, fmt.Errorf("invalid environment: %s", env)
	}

	for _, envVar := range requiredEnvVars {
		if os.Getenv(envVar) == "" {
			return nil, fmt.Errorf("environment variable %s is required", envVar)
		}
	}

	// Create config struct
	config := &Config{
		Port:               getEnvWithDefault("PORT", "8000"),
		ClientPort:         getEnvWithDefault("CLIENT_PORT", "5173"),
		ClientURL:          os.Getenv("CLIENT_URL"),
		ServerPort:         getEnvWithDefault("SERVER_PORT", "8000"),
		ServerURL:          os.Getenv("SERVER_URL"),
		DatabaseURL:        os.Getenv("DATABASE_URL"),
		GoogleClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
		GoogleClientSecret: os.Getenv("GOOGLE_CLIENT_SECRET"),
		RedirectURL:        os.Getenv("REDIRECT_URL"),
		JWTSecret:          os.Getenv("JWT_SECRET"),

		// Logging configuration with defaults
		LogLevel:      getEnvWithDefault("LOG_LEVEL", "info"),
		LogFormat:     getEnvWithDefault("LOG_FORMAT", "json"),
		LogFile:       getEnvWithDefault("LOG_FILE", "logs/app.log"),
		ErrorLogFile:  getEnvWithDefault("ERROR_LOG_FILE", "logs/error.log"),
		LogMaxSize:    getEnvIntWithDefault("LOG_MAX_SIZE", 1),     // 1MB
		LogMaxBackups: getEnvIntWithDefault("LOG_MAX_BACKUPS", 30), // 30 backups
		LogMaxAge:     getEnvIntWithDefault("LOG_MAX_AGE", 1),      // 1 day
		LogCompress:   getEnvBoolWithDefault("LOG_COMPRESS", true),
	}

	return config, nil
}

// getEnvWithDefault gets an environment variable or returns a default value
func getEnvWithDefault(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}

// getEnvIntWithDefault gets an environment variable as int or returns a default value
func getEnvIntWithDefault(key string, defaultValue int) int {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	var intValue int
	_, err := fmt.Sscanf(value, "%d", &intValue)
	if err != nil {
		return defaultValue
	}
	return intValue
}

// getEnvBoolWithDefault gets an environment variable as bool or returns a default value
func getEnvBoolWithDefault(key string, defaultValue bool) bool {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	var boolValue bool
	_, err := fmt.Sscanf(value, "%t", &boolValue)
	if err != nil {
		return defaultValue
	}
	return boolValue
}
