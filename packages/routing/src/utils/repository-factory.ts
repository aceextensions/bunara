import { Repository, PrismaClient } from '@bunara/database';
import type { EntityMetadata } from '@bunara/metadata';

/**
 * Repository Factory
 * Creates repository instances for entities
 */
export class RepositoryFactory {
  private static prisma: PrismaClient | null = null;
  private static repositories = new Map<string, Repository<any, any>>();

  /**
   * Set Prisma client instance
   */
  static setPrismaClient(prisma: PrismaClient): void {
    this.prisma = prisma;
    this.repositories.clear();
  }

  /**
   * Get repository for an entity
   */
  static getRepository<T extends { id?: any } = any>(entity: EntityMetadata): Repository<T, any> {
    if (!this.prisma) {
      throw new Error('Prisma client not initialized. Call setPrismaClient() first.');
    }

    // Map table name to Prisma model name (e.g., "books" -> "book")
    const modelName = this.tableNameToModelName(entity.tableName);

    // Check if repository already exists
    const cacheKey = `${entity.name}_${modelName}`;
    if (this.repositories.has(cacheKey)) {
      return this.repositories.get(cacheKey)!;
    }

    // Create new repository
    const repository = new Repository<T, any>(this.prisma, modelName);
    this.repositories.set(cacheKey, repository);
    return repository;
  }

  /**
   * Convert table name to Prisma model name
   * "books" -> "Book" (capitalize first letter, singularize)
   */
  private static tableNameToModelName(tableName: string): string {
    // Remove trailing 's' for plural tables
    let modelName = tableName;
    if (tableName.endsWith('s') && tableName.length > 1) {
      modelName = tableName.slice(0, -1);
    }
    // Capitalize first letter (Prisma models are PascalCase)
    return modelName.charAt(0).toUpperCase() + modelName.slice(1);
  }

  /**
   * Clear all repositories
   */
  static clear(): void {
    this.repositories.clear();
  }
}

