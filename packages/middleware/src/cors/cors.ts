import type { Context, Next } from 'hono';

export interface CorsOptions {
  origin?: string | string[] | ((origin: string) => boolean);
  methods?: string[];
  allowedHeaders?: string[];
  exposedHeaders?: string[];
  credentials?: boolean;
  maxAge?: number;
}

/**
 * CORS Middleware
 */
export function cors(options: CorsOptions = {}) {
  const {
    origin = '*',
    methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders = ['Content-Type', 'Authorization'],
    exposedHeaders = [],
    credentials = false,
    maxAge = 86400,
  } = options;

  return async (c: Context, next: Next) => {
    const requestOrigin = c.req.header('Origin');

    // Handle preflight
    if (c.req.method === 'OPTIONS') {
      let allowOrigin = '*';
      
      if (typeof origin === 'function') {
        allowOrigin = origin(requestOrigin || '') ? requestOrigin || '*' : 'false';
      } else if (Array.isArray(origin)) {
        allowOrigin = origin.includes(requestOrigin || '') ? requestOrigin || '*' : 'false';
      } else if (origin !== '*') {
        allowOrigin = origin;
      }

      c.header('Access-Control-Allow-Origin', allowOrigin);
      c.header('Access-Control-Allow-Methods', methods.join(', '));
      c.header('Access-Control-Allow-Headers', allowedHeaders.join(', '));
      c.header('Access-Control-Max-Age', maxAge.toString());
      
      if (credentials) {
        c.header('Access-Control-Allow-Credentials', 'true');
      }

      return c.body(null, 204);
    }

    // Handle actual request
    let allowOrigin = '*';
    if (typeof origin === 'function') {
      allowOrigin = origin(requestOrigin || '') ? requestOrigin || '*' : 'false';
    } else if (Array.isArray(origin)) {
      allowOrigin = origin.includes(requestOrigin || '') ? requestOrigin || '*' : 'false';
    } else if (origin !== '*') {
      allowOrigin = origin;
    }

    c.header('Access-Control-Allow-Origin', allowOrigin);
    if (exposedHeaders.length > 0) {
      c.header('Access-Control-Expose-Headers', exposedHeaders.join(', '));
    }
    if (credentials) {
      c.header('Access-Control-Allow-Credentials', 'true');
    }

    await next();
  };
}

