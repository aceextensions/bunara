# @bunara/database

Database package for Bunara framework using Prisma ORM.

## Setup

1. **Configure Prisma Schema**

   Edit `prisma/schema.prisma` to define your database schema.

2. **Set Database URL**

   Set the `DATABASE_URL` environment variable:
   ```bash
   export DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
   ```

3. **Generate Prisma Client**

   ```bash
   bun run prisma:generate
   ```

4. **Run Migrations**

   ```bash
   bun run prisma:migrate
   ```

## Usage

```typescript
import { getPrismaClient, Repository } from '@bunara/database';

// Get Prisma client
const prisma = getPrismaClient();

// Create repository for a model
const bookRepository = new Repository(prisma, 'book');

// Use repository methods
const books = await bookRepository.find();
const book = await bookRepository.findById('123');
const newBook = await bookRepository.create({ title: 'New Book' });
```

## Features

- Prisma ORM integration
- Type-safe repository pattern
- Automatic migrations
- Prisma Studio for database management

