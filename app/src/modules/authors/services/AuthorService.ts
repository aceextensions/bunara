import { Repository } from '@bunara/database';
import type { PrismaClient } from '@prisma/client';
import type { Author } from '../entity/Author';

export class AuthorService {
  private repository: Repository<Author, 'author'>;

  constructor(prisma: PrismaClient) {
    this.repository = new Repository<Author, 'author'>(prisma, 'author');
  }

  async findAll(): Promise<Author[]> {
    return this.repository.find();
  }

  async findOne(id: string): Promise<Author | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Author, 'id' | 'createdAt' | 'updatedAt'>): Promise<Author> {
    return this.repository.create({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);
  }

  async update(id: string, data: Partial<Author>): Promise<Author | null> {
    return this.repository.update(id, {
      ...data,
      updatedAt: new Date(),
    } as any);
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}

