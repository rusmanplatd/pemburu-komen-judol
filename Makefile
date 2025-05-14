# Default tag based on timestamp if not specified
REPOSITORY_OWNER := ${or ${REPOSITORY_OWNER}, "rusman-plat-d"}
REPO_NAME := ${or ${REPO_NAME}, "pemburu-komen-judol"}
COMMIT_HASH := $(shell git rev-parse --short HEAD)
TAG_NAME := $(or $(TAG_NAME), v$(shell TZ=UTC date +"%Y.%m.%d.%H.%M.%S"))
export TAG_NAME

build-client:
	@cd client && npm run build && npm run cp-build
	@cd server && go build -o build/static cmd/static/main.go
	@cd server && docker compose build static --build-arg REPOSITORY_OWNER=$(REPOSITORY_OWNER) --build-arg REPO_NAME=$(REPO_NAME) --build-arg COMMIT_HASH=$(COMMIT_HASH) --build-arg TAG_NAME=$(TAG_NAME)

build-app: build-client
	@cd server && go build -o build/app cmd/app/main.go
	@cd server && docker compose build app --build-arg REPOSITORY_OWNER=$(REPOSITORY_OWNER) --build-arg REPO_NAME=$(REPO_NAME) --build-arg COMMIT_HASH=$(COMMIT_HASH) --build-arg TAG_NAME=$(TAG_NAME)

build-server:
	@cd server && go build -o build/server cmd/server/main.go
	@cd server && docker compose build server --build-arg REPOSITORY_OWNER=$(REPOSITORY_OWNER) --build-arg REPO_NAME=$(REPO_NAME) --build-arg COMMIT_HASH=$(COMMIT_HASH) --build-arg TAG_NAME=$(TAG_NAME)

build: build-app build-server

release: build
	docker image tag server-app rusmanplatd/app-pemburu-komen-judol:$(TAG_NAME)
	docker push rusmanplatd/app-pemburu-komen-judol:$(TAG_NAME)

	docker image tag server-server rusmanplatd/server-pemburu-komen-judol:$(TAG_NAME)
	docker push rusmanplatd/server-pemburu-komen-judol:$(TAG_NAME)

	docker image tag server-static rusmanplatd/static-pemburu-komen-judol:$(TAG_NAME)
	docker push rusmanplatd/static-pemburu-komen-judol:$(TAG_NAME)

	git push
	git tag $(TAG_NAME)
	git push origin $(TAG_NAME)
