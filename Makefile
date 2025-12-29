.PHONY: help install dev build test docker-up docker-down docker-logs db-setup db-migrate db-studio clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install all dependencies
	bun install

dev: ## Start development server with watch mode (auto-reload on file changes)
	bun --watch app/src/index.ts

build: ## Build all packages
	bun run build

test: ## Run tests
	bun test

docker-up: ## Start PostgreSQL with Docker
	docker compose up -d

docker-down: ## Stop PostgreSQL
	docker compose down

docker-logs: ## View PostgreSQL logs
	docker compose logs -f postgres

db-setup: ## Set up database (generate Prisma client and run migrations)
	cd packages/database && bun run prisma:generate && bun run prisma:migrate

db-migrate: ## Run Prisma migrations
	cd packages/database && bun run prisma:migrate

db-studio: ## Open Prisma Studio
	cd packages/database && bun run prisma:studio

db-reset: ## Reset database (WARNING: deletes all data)
	docker compose down
	rm -rf db-data
	docker compose up -d
	cd packages/database && bun run prisma:generate && bun run prisma:migrate

clean: ## Clean build artifacts
	rm -rf node_modules packages/*/node_modules packages/*/dist app/dist

setup: install docker-up db-setup ## Complete setup (install, start DB, setup Prisma)
	@echo "✅ Setup complete! Run 'make dev' to start the server."

