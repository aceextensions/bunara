/**
 * Database configuration
 * Prisma uses DATABASE_URL environment variable
 * Format: postgresql://user:password@host:port/database
 */

export const databaseConfig = {
  url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/bookshop',
};
