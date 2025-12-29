import { HonoAppFactory } from '@bunara/core';
import { MetadataCollector } from '@bunara/metadata';
import { RouteGenerator, RouteCollector, RouteTracker, RepositoryFactory, ValidatorRegistry } from '@bunara/routing';
import { OpenAPISchemaGenerator, swaggerUIHandler, PostmanCollectionGenerator } from '@bunara/docs';
import { getPrismaClient } from '@bunara/database';
import { bookModule } from './modules/books';
import { authorModule } from './modules/authors';
import { categoryModule } from './modules/categories';
import { BookCreateSchema, BookUpdateSchema } from './modules/books/validators/BookValidator';

/**
 * Bootstrap the application
 */
export function bootstrap() {
  // Create Hono app
  const app = HonoAppFactory.createDefault();

  // Initialize Prisma client and repository factory
  const prisma = getPrismaClient();
  RepositoryFactory.setPrismaClient(prisma);

  // Initialize metadata collector
  const metadataCollector = new MetadataCollector();

  // Collect metadata from all modules
  const modules = [bookModule, authorModule, categoryModule];
  const entities = modules.map((module) => {
    const metadata = metadataCollector.collect(module.entity);
    return { module, metadata };
  });

  // Register validators for entities
  ValidatorRegistry.register('Book', BookCreateSchema, BookUpdateSchema);

  // Generate routes for each entity
  entities.forEach(({ module, metadata }) => {
    // Register custom routes from module
    module.registerRoutes(app);

    // Generate CRUD routes
    RouteGenerator.generateCrudRoutes(app, {
      entity: metadata,
      operations: metadata.apiResource?.operations || ['list', 'read', 'create', 'update', 'delete'],
    });
  });

  // Health check endpoint (register before root to track it)
  RouteTracker.track('GET', '/health');
  app.get('/health', (c) => {
    return c.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Root endpoint - dynamically discover routes
  RouteTracker.track('GET', '/');
  app.get('/', (c) => {
    const routes = RouteCollector.formatRoutesForApi();
    return c.json({
      name: 'Bunara Bookshop API',
      version: '0.1.0',
      status: 'running',
      endpoints: routes,
      documentation: {
        openapi: '/api/docs/openapi.json',
        swagger: '/api/docs',
        postman: '/api/docs/postman.json',
      },
    });
  });

  // OpenAPI Documentation endpoints
  const allEntities = entities.map(({ metadata }) => metadata);
  const openApiSpec = OpenAPISchemaGenerator.generate(allEntities, {
    title: 'Bunara Bookshop API',
    version: '1.0.0',
    description: 'Auto-generated API documentation for Bookshop application',
    servers: [{ url: 'http://localhost:3000', description: 'Development server' }],
  });

  // Serve OpenAPI spec
  RouteTracker.track('GET', '/api/docs/openapi.json');
  app.get('/api/docs/openapi.json', (c) => {
    return c.json(openApiSpec);
  });

  // Serve Swagger UI
  RouteTracker.track('GET', '/api/docs');
  app.get('/api/docs', swaggerUIHandler('/api/docs/openapi.json'));

  // Serve Postman Collection
  const postmanCollection = PostmanCollectionGenerator.generateFromEntities(allEntities, {
    name: 'Bunara Bookshop API',
    description: 'Postman collection for Bunara Bookshop API',
    baseUrl: 'http://localhost:3000',
  });
  RouteTracker.track('GET', '/api/docs/postman.json');
  app.get('/api/docs/postman.json', (c) => {
    return c.json(postmanCollection);
  });

  // 404 handler - dynamically show available routes
  app.notFound((c) => {
    const routes = RouteCollector.formatRoutesForApi();
    return c.json(
      {
        error: 'Not Found',
        message: `Route ${c.req.path} not found`,
        availableEndpoints: routes,
      },
      404
    );
  });

  return app;
}

