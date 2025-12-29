import { PrismaClient } from '@prisma/client';

export interface FindOptions<T = any> {
  where?: Partial<T>;
  orderBy?: Array<{ field: keyof T; direction: 'ASC' | 'DESC' }>;
  limit?: number;
  offset?: number;
  include?: Record<string, boolean | object>;
}

/**
 * Base Repository class for database operations using Prisma
 */
export class Repository<T extends { id?: any }, Model extends string = string> {
  constructor(
    private prisma: PrismaClient,
    private modelName: Model
  ) {}

  /**
   * Find all records
   */
  async find(options?: FindOptions<T>): Promise<T[]> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    const args: any = {};

    if (options?.where) {
      args.where = options.where;
    }

    if (options?.orderBy) {
      args.orderBy = options.orderBy.map((o) => ({
        [o.field as string]: o.direction.toLowerCase(),
      }));
    }

    if (options?.limit) {
      args.take = options.limit;
    }

    if (options?.offset) {
      args.skip = options.offset;
    }

    if (options?.include) {
      args.include = options.include;
    }

    return model.findMany(args) as Promise<T[]>;
  }

  /**
   * Find one record
   */
  async findOne(options: FindOptions<T>): Promise<T | null> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    const args: any = {
      where: options.where || {},
    };

    if (options?.include) {
      args.include = options.include;
    }

    return model.findFirst(args) as Promise<T | null>;
  }

  /**
   * Find by ID
   */
  async findById(id: any, include?: Record<string, boolean | object>): Promise<T | null> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    const args: any = {
      where: { id },
    };

    if (include) {
      args.include = include;
    }

    return model.findUnique(args) as Promise<T | null>;
  }

  /**
   * Create a new record
   */
  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    return model.create({ data }) as Promise<T>;
  }

  /**
   * Update a record
   */
  async update(id: any, data: Partial<T>): Promise<T | null> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    try {
      return (await model.update({
        where: { id },
        data,
      })) as T;
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Record not found
        return null;
      }
      throw error;
    }
  }

  /**
   * Delete a record
   */
  async delete(id: any): Promise<boolean> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    try {
      await model.delete({ where: { id } });
      return true;
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Record not found
        return false;
      }
      throw error;
    }
  }

  /**
   * Count records
   */
  async count(options?: FindOptions<T>): Promise<number> {
    const model = (this.prisma as any)[this.modelName] as any;
    if (!model) {
      throw new Error(`Model ${this.modelName} not found in Prisma schema`);
    }

    const args: any = {};

    if (options?.where) {
      args.where = options.where;
    }

    return model.count(args) as Promise<number>;
  }

  /**
   * Execute raw query
   */
  async query(query: string, params?: any[]): Promise<any[]> {
    return this.prisma.$queryRawUnsafe(query, ...(params || [])) as Promise<any[]>;
  }

  /**
   * Get Prisma model delegate
   */
  getModel(): any {
    return (this.prisma as any)[this.modelName];
  }
}
