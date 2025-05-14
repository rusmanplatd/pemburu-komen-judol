package logger

import (
	"log"
	"os"
	"path/filepath"
	"time"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/config"
	"go.uber.org/zap"
	"go.uber.org/zap/zapcore"
	"gopkg.in/natefinch/lumberjack.v2"
)

var (
	// Log is the global logger instance
	Log *zap.Logger
	// Sugar is a sugared logger for convenience
	Sugar *zap.SugaredLogger
)

// Config holds the logger configuration
type Config struct {
	LogLevel      string // debug, info, warn, error, dpanic, panic, fatal
	LogFormat     string // json or console
	LogFile       string // path to log file
	ErrorLogFile  string // path to error log file
	MaxSize       int    // maximum size in megabytes before log is rotated
	MaxBackups    int    // maximum number of old log files to retain
	MaxAge        int    // maximum number of days to retain old log files
	Compress      bool   // compress rotated log files
	ConsoleOutput bool   // output logs to console
}

// DefaultConfig returns a default logger configuration
func DefaultConfig() *Config {
	return &Config{
		LogLevel:      "info",
		LogFormat:     "json",
		LogFile:       "logs/app.log",
		ErrorLogFile:  "logs/error.log",
		MaxSize:       1,    // 1MB
		MaxBackups:    30,   // 30 backups
		MaxAge:        1,    // 1 day
		Compress:      true, // compress rotated logs
		ConsoleOutput: true, // output to console as well
	}
}

// Initialize sets up the logger with the provided configuration
func Initialize(cfg *Config, additionalFields ...zapcore.Field) error {
	// Create logs directory if it doesn't exist
	logDir := filepath.Dir(cfg.LogFile)
	if err := os.MkdirAll(logDir, 0755); err != nil {
		return err
	}

	// Parse log level
	level := zapcore.InfoLevel
	if err := level.UnmarshalText([]byte(cfg.LogLevel)); err != nil {
		return err
	}

	// Configure standard log output
	standardCore := zapcore.NewCore(
		getEncoder(cfg),
		zapcore.AddSync(&lumberjack.Logger{
			Filename:   cfg.LogFile,
			MaxSize:    cfg.MaxSize,
			MaxBackups: cfg.MaxBackups,
			MaxAge:     cfg.MaxAge,
			Compress:   cfg.Compress,
		}),
		level,
	)

	// Configure error log output (error level and above)
	errorCore := zapcore.NewCore(
		getEncoder(cfg),
		zapcore.AddSync(&lumberjack.Logger{
			Filename:   cfg.ErrorLogFile,
			MaxSize:    cfg.MaxSize,
			MaxBackups: cfg.MaxBackups,
			MaxAge:     cfg.MaxAge,
			Compress:   cfg.Compress,
		}),
		zapcore.ErrorLevel,
	)

	// Add console output if enabled
	cores := []zapcore.Core{standardCore, errorCore}
	if cfg.ConsoleOutput {
		cores = append(cores, zapcore.NewCore(
			getEncoder(cfg),
			zapcore.AddSync(os.Stdout),
			level,
		))
	}

	// Create the logger
	core := zapcore.NewTee(cores...)
	Log = zap.New(core, zap.AddCaller(), zap.AddStacktrace(zapcore.ErrorLevel)).
		With(additionalFields...)
	Sugar = Log.Sugar()

	// Replace the standard library logger
	zap.RedirectStdLog(Log)

	return nil
}

// getEncoder returns a zapcore.Encoder based on the config
func getEncoder(cfg *Config) zapcore.Encoder {
	encoderConfig := zap.NewProductionEncoderConfig()
	encoderConfig.TimeKey = "timestamp"
	encoderConfig.EncodeTime = zapcore.ISO8601TimeEncoder
	encoderConfig.EncodeLevel = zapcore.CapitalLevelEncoder

	if cfg.LogFormat == "console" {
		return zapcore.NewConsoleEncoder(encoderConfig)
	}
	return zapcore.NewJSONEncoder(encoderConfig)
}

// Sync flushes any buffered log entries
func Sync() {
	if Log != nil {
		_ = Log.Sync()
	}
}

// Debug logs a debug message with structured fields
func Debug(msg string, fields ...zapcore.Field) {
	Log.Debug(msg, fields...)
}

// Info logs an info message with structured fields
func Info(msg string, fields ...zapcore.Field) {
	Log.Info(msg, fields...)
}

// Warn logs a warning message with structured fields
func Warn(msg string, fields ...zapcore.Field) {
	Log.Warn(msg, fields...)
}

// Error logs an error message with structured fields
func Error(msg string, fields ...zapcore.Field) {
	Log.Error(msg, fields...)
}

// Fatal logs a fatal message with structured fields and then calls os.Exit(1)
func Fatal(msg string, fields ...zapcore.Field) {
	Log.Fatal(msg, fields...)
}

// With creates a child logger with the given fields
func With(fields ...zapcore.Field) *zap.Logger {
	return Log.With(fields...)
}

// Named creates a logger with the specified name
func Named(name string) *zap.Logger {
	return Log.Named(name)
}

// Field constructors for common types
func String(key, value string) zapcore.Field {
	return zap.String(key, value)
}

func Int(key string, value int) zapcore.Field {
	return zap.Int(key, value)
}

func Bool(key string, value bool) zapcore.Field {
	return zap.Bool(key, value)
}

func Float64(key string, value float64) zapcore.Field {
	return zap.Float64(key, value)
}

func Duration(key string, value time.Duration) zapcore.Field {
	return zap.Duration(key, value)
}

func Error2(err error) zapcore.Field {
	return zap.Error(err)
}

func Any(key string, value interface{}) zapcore.Field {
	return zap.Any(key, value)
}

// MustInitDefault initializes the logger with default config and panics/logs fatal on error.
func MustInitDefault(additionalFields ...zapcore.Field) {
	if err := Initialize(DefaultConfig(), additionalFields...); err != nil {
		// Use standard log package to avoid recursion if logger is not ready
		log.Fatalf("Failed to initialize logger: %v", err)
	}
}

// MustInit initializes the logger with the provided config and panics/logs fatal on error.
func MustInit(cfg *Config, additionalFields ...zapcore.Field) {
	if err := Initialize(cfg, additionalFields...); err != nil {
		log.Fatalf("Failed to initialize logger: %v", err)
	}
}

// ConfigFromAppConfig creates a logger.Config from a config.Config.
func ConfigFromAppConfig(cfg *config.Config) *Config {
	return &Config{
		LogLevel:      cfg.LogLevel,
		LogFormat:     cfg.LogFormat,
		LogFile:       cfg.LogFile,
		ErrorLogFile:  cfg.ErrorLogFile,
		MaxSize:       cfg.LogMaxSize,
		MaxBackups:    cfg.LogMaxBackups,
		MaxAge:        cfg.LogMaxAge,
		Compress:      cfg.LogCompress,
		ConsoleOutput: true,
	}
}
