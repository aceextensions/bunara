# Docker Setup for PostgreSQL

This directory contains Docker configuration for running PostgreSQL locally.

## Quick Start

1. **Start PostgreSQL:**
   ```bash
   docker compose up -d
   ```

2. **Check if PostgreSQL is running:**
   ```bash
   docker compose ps
   ```

3. **View logs:**
   ```bash
   docker compose logs -f postgres
   ```

4. **Stop PostgreSQL:**
   ```bash
   docker compose down
   ```

5. **Stop and remove volumes (clean slate):**
   ```bash
   docker compose down
   ```

6. **Reset database (WARNING: deletes all data):**
   ```bash
   docker compose down
   rm -rf db-data
   docker compose up -d
   ```

## Database Connection

Once PostgreSQL is running, use these connection details:

- **Host:** localhost
- **Port:** 5432
- **Database:** bookshop
- **Username:** postgres
- **Password:** postgres
- **Connection URL:** `postgresql://postgres:postgres@localhost:5432/bookshop`

Set the `DATABASE_URL` environment variable:
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bookshop"
```

Or create a `.env` file:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/bookshop
```

## pgAdmin (Optional)

pgAdmin is included for database management:

- **URL:** http://localhost:5050
- **Email:** admin@bunara.local
- **Password:** admin

To connect to PostgreSQL from pgAdmin:
- Host: `postgres` (service name in docker compose)
- Port: `5432`
- Username: `postgres`
- Password: `postgres`

## Prisma Setup

After starting PostgreSQL:

1. **Generate Prisma Client:**
   ```bash
   cd packages/database
   bun run prisma:generate
   ```

2. **Run migrations:**
   ```bash
   bun run prisma:migrate
   ```

3. **Open Prisma Studio:**
   ```bash
   bun run prisma:studio
   ```

## Troubleshooting

### Port Already in Use

If port 5432 is already in use, modify `docker compose.yml`:
```yaml
ports:
  - "5433:5432"  # Use 5433 on host instead
```

Then update `DATABASE_URL`:
```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/bookshop
```

### Reset Database

To completely reset the database:
```bash
docker compose down -v
docker compose up -d
```

### Access PostgreSQL CLI

```bash
docker compose exec postgres psql -U postgres -d bookshop
```

## Production Considerations

For production, you should:
- Change default passwords
- Use environment variables for sensitive data
- Configure proper backup strategies
- Use managed database services (AWS RDS, Google Cloud SQL, etc.)

