import type { Hono } from 'hono';
import { Book } from './entity/Book';
import { registerBookRoutes } from './routes/book.routes';

export interface BookModule {
  name: 'books';
  entity: typeof Book;
  registerRoutes: (app: Hono) => void;
}

export const bookModule: BookModule = {
  name: 'books',
  entity: Book,
  registerRoutes: registerBookRoutes,
};

