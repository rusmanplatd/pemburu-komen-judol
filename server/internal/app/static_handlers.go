package app

import (
	"io"
	"io/fs"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
)

// ServeIndexHTML serves the index.html file from a filesystem for SPA routes
func ServeIndexHTML(w http.ResponseWriter, r *http.Request, fsys fs.FS) {
	indexHTML, err := fsys.Open("index.html")
	if err != nil {
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		logger.Error("Failed to open index.html", logger.Error2(err))
		return
	}
	defer indexHTML.Close()

	// Set appropriate content type
	w.Header().Set("Content-Type", "text/html; charset=utf-8")

	// Copy the file to the response writer
	_, err = io.Copy(w, indexHTML)
	if err != nil {
		logger.Error("Error copying index.html to response", logger.Error2(err))
	}
}

// CreateSPAHandler creates a handler that serves static files and falls back to index.html for SPA routing
func CreateSPAHandler(fileSystem fs.FS) http.HandlerFunc {
	fileServer := http.FileServer(http.FS(fileSystem))

	return func(w http.ResponseWriter, r *http.Request) {
		// If path starts with /api/, return 404 as it's an invalid API route
		if strings.HasPrefix(r.URL.Path, "/api/") {
			http.NotFound(w, r)
			return
		}

		// Special case for root path
		if r.URL.Path == "/" {
			ServeIndexHTML(w, r, fileSystem)
			return
		}

		// For any other path, try to serve the file directly
		fullPath := r.URL.Path[1:] // Remove leading slash for the fs.FS interface
		f, err := fileSystem.Open(fullPath)
		if err == nil {
			// File exists, serve it
			f.Close() // We just wanted to check existence
			fileServer.ServeHTTP(w, r)
			return
		}

		// For all other cases (file not found), serve index.html for SPA routing
		ServeIndexHTML(w, r, fileSystem)
	}
}

// CreateGinSPAHandler creates a handler specifically for Gin that serves static files and falls back to index.html for SPA routing
func CreateGinSPAHandler(fileSystem fs.FS) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Serve index.html for all other routes
		indexHTML, err := fileSystem.Open("index.html")
		if err != nil {
			c.String(http.StatusInternalServerError, "Internal Server Error")
			logger.Error("Failed to open index.html", logger.Error2(err))
			return
		}
		defer indexHTML.Close()

		// Set appropriate content type
		c.Header("Content-Type", "text/html; charset=utf-8")

		// Copy the file to the response
		_, err = io.Copy(c.Writer, indexHTML)
		if err != nil {
			logger.Error("Error copying index.html to response", logger.Error2(err))
		}
	}
}
