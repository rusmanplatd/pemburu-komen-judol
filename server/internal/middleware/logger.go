package middleware

import (
	"bytes"
	"io"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
	"go.uber.org/zap"
)

// Logger middleware logs request details and timing
func Logger() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		path := c.Request.URL.Path
		method := c.Request.Method
		clientIP := c.ClientIP()
		userAgent := c.Request.UserAgent()

		// Create a copy of the request body
		var buf bytes.Buffer
		tee := io.TeeReader(c.Request.Body, &buf)
		body, _ := io.ReadAll(tee)
		c.Request.Body = io.NopCloser(&buf)

		// Process request
		c.Next()

		// Log the request after completion
		duration := time.Since(start)
		status := c.Writer.Status()
		size := c.Writer.Size()

		// Limit the body size for logging
		logBody := string(body)
		if len(logBody) > 1000 {
			logBody = logBody[:1000] + "... (truncated)"
		}

		fields := []zap.Field{
			logger.String("client_ip", clientIP),
			logger.String("method", method),
			logger.String("path", path),
			logger.String("user_agent", userAgent),
			logger.Int("status", status),
			logger.String("status_text", statusCodeToText(status)),
			logger.Int("size", size),
			logger.Duration("latency", duration),
		}

		if len(c.Errors) > 0 {
			fields = append(fields, logger.String("errors", c.Errors.String()))
		}

		if len(logBody) > 0 && method != "GET" {
			fields = append(fields, logger.String("body", logBody))
		}

		// Log with appropriate level based on status code
		switch {
		case status >= 500:
			logger.Error("Server error", fields...)
		case status >= 400:
			logger.Warn("Client error", fields...)
		case status >= 300:
			logger.Info("Redirection", fields...)
		default:
			logger.Info("Request completed", fields...)
		}
	}
}

func statusCodeToText(status int) string {
	switch {
	case status >= 100 && status < 200:
		return "Informational"
	case status >= 200 && status < 300:
		return "Success"
	case status >= 300 && status < 400:
		return "Redirection"
	case status >= 400 && status < 500:
		return "Client Error"
	case status >= 500:
		return "Server Error"
	default:
		return "Unknown"
	}
}
