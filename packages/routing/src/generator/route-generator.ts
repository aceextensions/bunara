import type { Hono } from 'hono';
import type { EntityMetadata } from '@bunara/metadata';
import type { CrudRouteOptions, QueryParams } from '../types';
import { createHandler, readHandler, updateHandler, deleteHandler, listHandler } from '../handlers';
import { RouteTracker } from '../utils';


/**
 * Route Generator
 * Automatically generates REST routes from entity metadata
 */
export class RouteGenerator {
  /**
   * Generate CRUD routes for an entity
   */
  static generateCrudRoutes(app: Hono, options: CrudRouteOptions): void {
    const { entity, basePath, operations = ['list', 'read', 'create', 'update', 'delete'] } = options;
    const path = basePath || `/api/${entity.tableName}`;

    // List (GET /api/{resource})
    if (operations.includes('list')) {
      RouteTracker.track('GET', path);
      app.get(path, async (c) => {
        return listHandler(c, entity);
      });
    }

    // Read (GET /api/{resource}/:id)
    if (operations.includes('read')) {
      RouteTracker.track('GET', `${path}/:id`);
      app.get(`${path}/:id`, async (c) => {
        return readHandler(c, entity);
      });
    }

    // Create (POST /api/{resource})
    if (operations.includes('create')) {
      RouteTracker.track('POST', path);
      app.post(path, async (c) => {
        return createHandler(c, entity);
      });
    }

    // Update (PUT /api/{resource}/:id)
    if (operations.includes('update')) {
      RouteTracker.track('PUT', `${path}/:id`);
      app.put(`${path}/:id`, async (c) => {
        return updateHandler(c, entity);
      });

      // Patch (PATCH /api/{resource}/:id)
      RouteTracker.track('PATCH', `${path}/:id`);
      app.patch(`${path}/:id`, async (c) => {
        return updateHandler(c, entity);
      });
    }

    // Delete (DELETE /api/{resource}/:id)
    if (operations.includes('delete')) {
      RouteTracker.track('DELETE', `${path}/:id`);
      app.delete(`${path}/:id`, async (c) => {
        return deleteHandler(c, entity);
      });
    }

    // Field metadata endpoints
    RouteTracker.track('GET', `${path}/fields`);
    app.get(`${path}/fields`, async (c) => {
      return c.json(entity.properties);
    });

    RouteTracker.track('GET', `${path}/fields/grid`);
    app.get(`${path}/fields/grid`, async (c) => {
      const gridFields = Array.from(entity.properties.values()).map((prop) => ({
        name: prop.name,
        label: prop.name.charAt(0).toUpperCase() + prop.name.slice(1),
        type: prop.type,
        sortable: true,
        filterable: true,
        align: prop.type === 'number' ? 'right' : 'left',
      }));
      return c.json(gridFields);
    });
  }

  /**
   * Parse query parameters
   */
  static parseQueryParams(c: any): QueryParams {
    const query = c.req.query();
    const params: QueryParams = {};

    if (query.page) {
      params.page = parseInt(query.page, 10);
    }

    if (query.limit) {
      params.limit = parseInt(query.limit, 10);
    }

    if (query.sort) {
      params.sort = query.sort;
    }

    if (query.filter) {
      try {
        params.filter = typeof query.filter === 'string' ? JSON.parse(query.filter) : query.filter;
      } catch {
        params.filter = {};
      }
    }

    if (query.fields) {
      params.fields = query.fields.split(',');
    }

    return params;
  }
}

