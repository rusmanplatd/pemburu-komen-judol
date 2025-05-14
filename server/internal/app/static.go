package app

import (
	"embed"
	"fmt"
	"io/fs"
	"log"
	"net/http"

	"github.com/rusman-plat-d/pemburu-komen-judol/server/internal/utils/logger"
)

// Embed the build directory containing your React application
//
//go:embed public
var reactBuild embed.FS

const (
	contentTypeHeader = "Content-Type"
	contentTypeJSON   = "application/json"
)

// Static represents the HTTP server for the application
type Static struct {
	ApiUrl  string
	Port    string
	BuildFS fs.FS
	mux     *http.ServeMux
}

// NewStatic creates a new server instance with the given configuration
func NewStatic(port string, apiUrl string) *Static {
	buildFS, err := fs.Sub(reactBuild, "public")
	if err != nil {
		log.Fatal("Failed to create sub filesystem:", err)
	}

	return &Static{
		ApiUrl:  apiUrl,
		Port:    port,
		BuildFS: buildFS,
		mux:     http.NewServeMux(),
	}
}

// RegisterRoutes sets up all the routes for the server
func (s *Static) RegisterRoutes() {
	// First register all API routes
	s.mux.HandleFunc("/api/hello", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set(contentTypeHeader, contentTypeJSON)
		w.Write([]byte(`{"message": "Hello from Go backend!"}`))
	})
	s.mux.HandleFunc("/api/config.json", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set(contentTypeHeader, contentTypeJSON)
		w.Write([]byte(fmt.Sprintf(`{"apiUrl": "%s"}`, s.ApiUrl)))
	})

	// Handle all other routes with the SPA handler
	s.mux.HandleFunc("/", CreateSPAHandler(s.BuildFS))
}

// Start begins listening on the configured port
func (s *Static) Start() error {
	logger.Info("Static server starting", logger.String("address", "http://127.0.0.1:"+s.Port))
	return http.ListenAndServe(":"+s.Port, s.mux)
}
