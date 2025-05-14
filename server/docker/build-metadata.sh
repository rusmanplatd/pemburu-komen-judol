#!/bin/sh
# build-metadata.sh - Script to generate Go build metadata ldflags

# Set default values for arguments if not provided
REPOSITORY_OWNER=${1:-"rusman-plat-d"}
REPO_NAME=${2:-"pemburu-komen-judol"}
COMMIT_HASH=${3:-""}
TAG_NAME=${4:-""}
MAIN_PATH=${5:-"cmd/app/main.go"}

# Gather build metadata
APP_NAME="Pemburu Komen Judol"
APP_DESCRIPTION="Platform ini membantu para kreator konten mengelola kehadiran YouTube mereka, menganalisis metrik kinerja, dan memoderasi komentar secara efisien dengan kemampuan deteksi spam tingkat lanjut."
GIT_REPOSITORY="github.com/${REPOSITORY_OWNER}/${REPO_NAME}"
REPO_URL="https://${GIT_REPOSITORY}"
BUILD_TIME=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
GO_VERSION=$(go version | cut -d ' ' -f 3)
GOOS=$(go env GOOS)
GOARCH=$(go env GOARCH)

# Create ldflags string
VERSION_FLAGS="-X '${GIT_REPOSITORY}/server.AppName=${APP_NAME}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.AppDescription=${APP_DESCRIPTION}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.AppIcon=/public/vite.svg'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.AppAuthor=${REPOSITORY_OWNER}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.AppWebsite=${REPO_URL}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.AppRepository=${REPO_URL}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.Version=${TAG_NAME}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.CommitHash=${COMMIT_HASH}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.BuildTime=${BUILD_TIME}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.GoVersion=${GO_VERSION}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.OS=${GOOS}'"
VERSION_FLAGS="${VERSION_FLAGS} -X '${GIT_REPOSITORY}/server.Arch=${GOARCH}'"

echo "Building pemburu-komen-judol with ldflags: ${VERSION_FLAGS}"

# Build the application
CGO_ENABLED=0 go build -v -ldflags="${VERSION_FLAGS}" -o pemburu-komen-judol "${MAIN_PATH}"
