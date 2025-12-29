import type { Context } from 'hono';

export type SerializationFormat = 'json' | 'jsonld' | 'hal' | 'jsonapi';

/**
 * Content Negotiator
 * Determines the requested serialization format from Accept header
 */
export class ContentNegotiator {
  /**
   * Get format from Accept header
   */
  static getFormat(c: Context): SerializationFormat {
    const accept = c.req.header('Accept') || 'application/json';

    if (accept.includes('application/ld+json')) {
      return 'jsonld';
    }
    if (accept.includes('application/hal+json')) {
      return 'hal';
    }
    if (accept.includes('application/vnd.api+json')) {
      return 'jsonapi';
    }

    return 'json'; // Default
  }

  /**
   * Get content type for format
   */
  static getContentType(format: SerializationFormat): string {
    const contentTypes: Record<SerializationFormat, string> = {
      json: 'application/json',
      jsonld: 'application/ld+json',
      hal: 'application/hal+json',
      jsonapi: 'application/vnd.api+json',
    };
    return contentTypes[format];
  }
}

