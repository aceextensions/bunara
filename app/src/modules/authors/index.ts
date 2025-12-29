import type { Hono } from 'hono';
import { Author } from './entity/Author';
import { registerAuthorRoutes } from './routes/author.routes';

export interface AuthorModule {
  name: 'authors';
  entity: typeof Author;
  registerRoutes: (app: Hono) => void;
}

export const authorModule: AuthorModule = {
  name: 'authors',
  entity: Author,
  registerRoutes: registerAuthorRoutes,
};

