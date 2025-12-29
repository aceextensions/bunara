import { PrismaClient } from '@prisma/client';

let prisma: PrismaClient | null = null;

/**
 * Get or create Prisma client instance
 * Uses singleton pattern to ensure single instance
 */
export function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    });
  }
  return prisma;
}

/**
 * Disconnect Prisma client
 */
export async function disconnectPrisma(): Promise<void> {
  if (prisma) {
    await prisma.$disconnect();
    prisma = null;
  }
}

/**
 * Prisma Client Factory
 */
export class PrismaClientFactory {
  /**
   * Create a new Prisma client instance
   */
  static create(options?: {
    log?: Array<'query' | 'info' | 'warn' | 'error'>;
  }): PrismaClient {
    return new PrismaClient({
      log: options?.log || (process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']),
    });
  }

  /**
   * Get singleton instance
   */
  static getInstance(): PrismaClient {
    return getPrismaClient();
  }
}

export { PrismaClient } from '@prisma/client';

