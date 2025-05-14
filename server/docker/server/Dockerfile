FROM golang:1.24-alpine AS build

WORKDIR /app

# Copy go.mod and go.sum first for better caching
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the source code
COPY . .
RUN chmod +x /app/docker/build-metadata.sh

ARG REPOSITORY_OWNER
ARG REPO_NAME
ARG COMMIT_HASH
ARG TAG_NAME
# Build the app binary using the shared script
RUN /app/docker/build-metadata.sh "${REPOSITORY_OWNER}" "${REPO_NAME}" "${COMMIT_HASH}" "${TAG_NAME}" "/app/cmd/server/main.go"

# Use a smaller image for the final application
FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /app

# Copy the binary from the build stage
COPY --from=build /app/pemburu-komen-judol .

# Make sure the binary is executable
RUN chmod +x ./pemburu-komen-judol

# Run the application
CMD ["./pemburu-komen-judol"]
