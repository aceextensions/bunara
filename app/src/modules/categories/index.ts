import type { Hono } from 'hono';
import { Category } from './entity/Category';
import { registerCategoryRoutes } from './routes/category.routes';

export interface CategoryModule {
  name: 'categories';
  entity: typeof Category;
  registerRoutes: (app: Hono) => void;
}

export const categoryModule: CategoryModule = {
  name: 'categories',
  entity: Category,
  registerRoutes: registerCategoryRoutes,
};

