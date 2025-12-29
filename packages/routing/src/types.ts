import type { Context } from 'hono';
import type { EntityMetadata } from '@bunara/metadata';

export interface RouteConfig {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  handler: (c: Context) => Promise<Response> | Response;
}

export interface CrudRouteOptions {
  entity: EntityMetadata;
  basePath?: string;
  operations?: string[];
}

export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  filter?: Record<string, any>;
  fields?: string[];
}

