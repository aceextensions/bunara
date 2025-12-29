import { Repository } from '@bunara/database';
import type { PrismaClient } from '@prisma/client';
import type { Book } from '../entity/Book';

/**
 * Book Service
 * Business logic for Book entity
 */
export class BookService {
  private repository: Repository<Book, 'book'>;

  constructor(prisma: PrismaClient) {
    this.repository = new Repository<Book, 'book'>(prisma, 'book');
  }

  async findAll(): Promise<Book[]> {
    return this.repository.find();
  }

  async findOne(id: string): Promise<Book | null> {
    return this.repository.findById(id);
  }

  async create(data: Omit<Book, 'id' | 'createdAt' | 'updatedAt'>): Promise<Book> {
    return this.repository.create({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as any);
  }

  async update(id: string, data: Partial<Book>): Promise<Book | null> {
    return this.repository.update(id, {
      ...data,
      updatedAt: new Date(),
    } as any);
  }

  async delete(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }
}

