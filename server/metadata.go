package server

// Build information, populated during build time
var (
	// Application metadata
	AppName        string // Name of the application
	AppDescription string // Short description of what the application does
	AppIcon        string // Path to the application icon
	AppAuthor      string // Author/Organization name
	AppWebsite     string // Website URL
	AppRepository  string // Repository URL

	// Version information
	Version    string // Version from git tag
	CommitHash string // Git commit hash
	BuildTime  string // Time when binary was built
	GoVersion  string // Go version used to build the binary
	OS         string // Operating system target
	Arch       string // CPU architecture target
)

// GetMetadata returns a map of all version and application information
func GetMetadata() map[string]string {
	return map[string]string{
		// Application metadata
		"appName":        AppName,
		"appDescription": AppDescription,
		"appIcon":        AppIcon,
		"appAuthor":      AppAuthor,
		"appWebsite":     AppWebsite,
		"appRepository":  AppRepository,

		// Version information
		"version":    Version,
		"commitHash": CommitHash,
		"buildTime":  BuildTime,
		"goVersion":  GoVersion,
		"os":         OS,
		"arch":       Arch,
	}
}
