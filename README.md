# Bunara Framework

A comprehensive API framework built with Bun.js that automatically generates REST APIs, GraphQL schemas, admin interfaces, and documentation from plain TypeScript entity definitions.

## Features

- 🚀 **Auto CRUD APIs** - Define entities, get full REST APIs automatically
- 📊 **GraphQL Support** - Auto-generated GraphQL schemas and resolvers
- 🔐 **Authentication & Authorization** - JWT, OAuth2, RBAC support
- 📝 **Validation** - Schema-based validation with Zod
- 🎨 **Admin UI** - Reusable React component library
- 📚 **Auto Documentation** - OpenAPI/Swagger UI generation
- 🗄️ **PostgreSQL** - Built-in database adapter
- 🔧 **Modular Architecture** - Monorepo with independent packages

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) installed
- [Docker](https://www.docker.com) installed (for PostgreSQL)

### Setup

1. **Start PostgreSQL with Docker:**
   ```bash
   docker compose up -d
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```

4. **Generate Prisma Client:**
   ```bash
   cd packages/database
   bun run prisma:generate
   ```

5. **Run migrations:**
   ```bash
   bun run prisma:migrate
   ```

6. **Start development server (with auto-reload on file changes):**
   ```bash
   bun run dev
   # or
   make dev
   ```
   
   The server will automatically restart when you make changes to any file.

### Docker Commands

```bash
# Start PostgreSQL
docker compose up -d

# Stop PostgreSQL
docker compose down

# View logs
docker compose logs -f postgres

# Access PostgreSQL CLI
docker compose exec postgres psql -U postgres -d bookshop
```

## Project Structure

```
bunara/
├── packages/          # Core Bunara packages
├── app/               # Client application
├── apps/              # Application implementations
└── frontend/          # Next.js PWA frontend
```

## License

MIT

