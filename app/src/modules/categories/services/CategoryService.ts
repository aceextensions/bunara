import { Repository } from '@bunara/database';
import type { PrismaClient } from '@prisma/client';
import type { Category } from '../entity/Category';

export class CategoryService {
  private repository: Repository<Category, 'category'>;

  constructor(prisma: PrismaClient) {
    this.repository = new Repository<Category, 'category'>(prisma, 'category');
  }

  async findAll(): Promise<Category[]> {
    return this.repository.find();
  }

  async findOne(id: string): Promise<Category | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    return this.repository.create({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);
  }

  async update(id: string, data: Partial<Category>): Promise<Category | null> {
    return this.repository.update(id, {
      ...data,
      updatedAt: new Date(),
    } as any);
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}

