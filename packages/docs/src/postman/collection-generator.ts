import type { EntityMetadata } from '@bunara/metadata';
import type { OpenAPISpec } from '../types';

export interface PostmanCollection {
  info: {
    name: string;
    description?: string;
    schema: string;
    _exporter_id?: string;
  };
  item: PostmanItem[];
  variable?: Array<{
    key: string;
    value: string;
    type: string;
  }>;
}

export interface PostmanItem {
  name: string;
  request: {
    method: string;
    header: Array<{ key: string; value: string; type: string }>;
    url: {
      raw: string;
      host: string[];
      path: string[];
      query?: Array<{ key: string; value: string; description?: string }>;
    };
    body?: {
      mode: string;
      raw?: string;
      options?: {
        raw: {
          language: string;
        };
      };
    };
    description?: string;
  };
  response: any[];
  item?: PostmanItem[];
}

/**
 * Postman Collection Generator
 * Generates Postman collection from entity metadata or OpenAPI spec
 */
export class PostmanCollectionGenerator {
  /**
   * Generate Postman collection from entities
   */
  static generateFromEntities(
    entities: EntityMetadata[],
    options: {
      name?: string;
      description?: string;
      baseUrl?: string;
    } = {}
  ): PostmanCollection {
    const {
      name = 'Bunara API Collection',
      description = 'Auto-generated Postman collection',
      baseUrl = 'http://localhost:3000',
    } = options;

    const collection: PostmanCollection = {
      info: {
        name,
        description,
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      },
      item: [],
      variable: [
        {
          key: 'baseUrl',
          value: baseUrl,
          type: 'string',
        },
      ],
    };

    // Generate items for each entity
    entities.forEach((entity) => {
      const resourcePath = entity.apiResource?.path || `/api/${entity.tableName}`;
      const operations = entity.apiResource?.operations || ['list', 'read', 'create', 'update', 'delete'];

      const entityFolder: PostmanItem = {
        name: entity.name,
        request: {
          method: 'GET',
          header: [
            {
              key: 'Content-Type',
              value: 'application/json',
              type: 'text',
            },
          ],
          url: {
            raw: '{{baseUrl}}' + resourcePath,
            host: ['{{baseUrl}}'],
            path: resourcePath.split('/').filter(Boolean),
          },
          description: `Operations for ${entity.name}`,
        },
        response: [],
      };

      const items: PostmanItem[] = [];

      // List endpoint
      if (operations.includes('list')) {
        items.push({
          name: `List ${entity.name}`,
          request: {
            method: 'GET',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath + '?page=1&limit=30',
              host: ['{{baseUrl}}'],
              path: resourcePath.split('/').filter(Boolean),
              query: [
                { key: 'page', value: '1', description: 'Page number' },
                { key: 'limit', value: '30', description: 'Items per page' },
                { key: 'sort', value: '', description: 'Sort field (e.g., "title:asc")' },
              ],
            },
            description: `Get a list of ${entity.name} resources`,
          },
          response: [],
        });
      }

      // Read endpoint
      if (operations.includes('read')) {
        items.push({
          name: `Get ${entity.name} by ID`,
          request: {
            method: 'GET',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath + '/:id',
              host: ['{{baseUrl}}'],
              path: [...resourcePath.split('/').filter(Boolean), ':id'],
            },
            description: `Get a single ${entity.name} resource by ID`,
          },
          response: [],
        });
      }

      // Create endpoint
      if (operations.includes('create')) {
        const exampleBody = this.generateExampleBody(entity);
        items.push({
          name: `Create ${entity.name}`,
          request: {
            method: 'POST',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath,
              host: ['{{baseUrl}}'],
              path: resourcePath.split('/').filter(Boolean),
            },
            body: {
              mode: 'raw',
              raw: JSON.stringify(exampleBody, null, 2),
              options: {
                raw: {
                  language: 'json',
                },
              },
            },
            description: `Create a new ${entity.name} resource`,
          },
          response: [],
        });
      }

      // Update endpoint
      if (operations.includes('update')) {
        const exampleBody = this.generateExampleBody(entity);
        items.push({
          name: `Update ${entity.name}`,
          request: {
            method: 'PUT',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath + '/:id',
              host: ['{{baseUrl}}'],
              path: [...resourcePath.split('/').filter(Boolean), ':id'],
            },
            body: {
              mode: 'raw',
              raw: JSON.stringify(exampleBody, null, 2),
              options: {
                raw: {
                  language: 'json',
                },
              },
            },
            description: `Update a ${entity.name} resource (full update)`,
          },
          response: [],
        });

        // Patch endpoint
        items.push({
          name: `Patch ${entity.name}`,
          request: {
            method: 'PATCH',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath + '/:id',
              host: ['{{baseUrl}}'],
              path: [...resourcePath.split('/').filter(Boolean), ':id'],
            },
            body: {
              mode: 'raw',
              raw: JSON.stringify({}, null, 2),
              options: {
                raw: {
                  language: 'json',
                },
              },
            },
            description: `Partially update a ${entity.name} resource`,
          },
          response: [],
        });
      }

      // Delete endpoint
      if (operations.includes('delete')) {
        items.push({
          name: `Delete ${entity.name}`,
          request: {
            method: 'DELETE',
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + resourcePath + '/:id',
              host: ['{{baseUrl}}'],
              path: [...resourcePath.split('/').filter(Boolean), ':id'],
            },
            description: `Delete a ${entity.name} resource`,
          },
          response: [],
        });
      }

      // Field metadata endpoints
      items.push({
        name: `Get ${entity.name} Fields`,
        request: {
          method: 'GET',
          header: [
            {
              key: 'Content-Type',
              value: 'application/json',
              type: 'text',
            },
          ],
          url: {
            raw: '{{baseUrl}}' + resourcePath + '/fields',
            host: ['{{baseUrl}}'],
            path: [...resourcePath.split('/').filter(Boolean), 'fields'],
          },
          description: `Get field metadata for ${entity.name} form generation`,
        },
        response: [],
      });

      items.push({
        name: `Get ${entity.name} Grid Fields`,
        request: {
          method: 'GET',
          header: [
            {
              key: 'Content-Type',
              value: 'application/json',
              type: 'text',
            },
          ],
          url: {
            raw: '{{baseUrl}}' + resourcePath + '/fields/grid',
            host: ['{{baseUrl}}'],
            path: [...resourcePath.split('/').filter(Boolean), 'fields', 'grid'],
          },
          description: `Get grid field metadata for ${entity.name} table configuration`,
        },
        response: [],
      });

      // Add entity folder with items (Postman v2.1.0 supports nested items)
      collection.item.push({
        name: entity.name,
        item: items,
        request: entityFolder.request,
        response: [],
      } as any);
    });

    // Add utility endpoints
    collection.item.push({
      name: 'Health Check',
      request: {
        method: 'GET',
        header: [
          {
            key: 'Content-Type',
            value: 'application/json',
            type: 'text',
          },
        ],
        url: {
          raw: '{{baseUrl}}/health',
          host: ['{{baseUrl}}'],
          path: ['health'],
        },
        description: 'Health check endpoint',
      },
      response: [],
    });

    return collection;
  }

  /**
   * Generate example request body from entity
   * Includes relation foreign keys (e.g., authorId)
   */
  private static generateExampleBody(entity: EntityMetadata): Record<string, any> {
    const body: Record<string, any> = {};

    // Add regular properties (skip id, createdAt, updatedAt)
    entity.properties.forEach((prop) => {
      // Skip id, createdAt, updatedAt for request body
      if (prop.name === 'id' || prop.name === 'createdAt' || prop.name === 'updatedAt') {
        return;
      }

      switch (prop.type) {
        case 'string':
        case 'text':
        case 'uuid':
          body[prop.name] = prop.name === 'email' ? 'example@example.com' : `Example ${prop.name}`;
          break;
        case 'number':
          body[prop.name] = 0;
          break;
        case 'boolean':
          body[prop.name] = false;
          break;
        case 'date':
          body[prop.name] = new Date().toISOString();
          break;
        case 'json':
          body[prop.name] = {};
          break;
        default:
          body[prop.name] = '';
      }
    });

    // Add relation foreign keys (e.g., authorId for author relation)
    entity.relations.forEach((relation, fieldName) => {
      // For many-to-one and one-to-one relations, add the foreign key field
      if (relation.type === 'many-to-one' || relation.type === 'one-to-one') {
        const fkFieldName = `${fieldName}Id`;
        body[fkFieldName] = '00000000-0000-0000-0000-000000000000'; // Example UUID
      }
      // For many-to-many relations, add array of IDs
      else if (relation.type === 'many-to-many') {
        const fkFieldName = `${fieldName}Ids`;
        body[fkFieldName] = ['00000000-0000-0000-0000-000000000000']; // Example UUID array
      }
    });

    return body;
  }

  /**
   * Generate Postman collection from OpenAPI spec
   */
  static generateFromOpenAPI(
    openApiSpec: OpenAPISpec,
    options: {
      name?: string;
      description?: string;
      baseUrl?: string;
    } = {}
  ): PostmanCollection {
    const {
      name = openApiSpec.info.title || 'API Collection',
      description = openApiSpec.info.description || 'Auto-generated Postman collection',
      baseUrl = openApiSpec.servers?.[0]?.url || 'http://localhost:3000',
    } = options;

    const collection: PostmanCollection = {
      info: {
        name,
        description,
        schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
      },
      item: [],
      variable: [
        {
          key: 'baseUrl',
          value: baseUrl,
          type: 'string',
        },
      ],
    };

    // Group paths by tag
    const pathsByTag: Record<string, PostmanItem[]> = {};

    Object.entries(openApiSpec.paths).forEach(([path, methods]) => {
      Object.entries(methods).forEach(([method, operation]: [string, any]) => {
        const tag = operation.tags?.[0] || 'Default';
        if (!pathsByTag[tag]) {
          pathsByTag[tag] = [];
        }

        const item: PostmanItem = {
          name: operation.summary || `${method.toUpperCase()} ${path}`,
          request: {
            method: method.toUpperCase(),
            header: [
              {
                key: 'Content-Type',
                value: 'application/json',
                type: 'text',
              },
            ],
            url: {
              raw: '{{baseUrl}}' + path,
              host: ['{{baseUrl}}'],
              path: path.split('/').filter(Boolean),
            },
            description: operation.description,
          },
          response: [],
        };

        // Add query parameters
        if (operation.parameters) {
          item.request.url.query = operation.parameters
            .filter((p: any) => p.in === 'query')
            .map((p: any) => ({
              key: p.name,
              value: p.schema?.default?.toString() || '',
              description: p.description,
            }));
        }

        // Add request body
        if (operation.requestBody) {
          const schema = operation.requestBody.content?.['application/json']?.schema;
          if (schema) {
            item.request.body = {
              mode: 'raw',
              raw: JSON.stringify(this.schemaToExample(schema), null, 2),
              options: {
                raw: {
                  language: 'json',
                },
              },
            };
          }
        }

        pathsByTag[tag].push(item);
      });
    });

    // Create folders for each tag
    Object.entries(pathsByTag).forEach(([tag, items]) => {
      collection.item.push({
        name: tag,
        request: {
          method: 'GET',
          header: [],
          url: {
            raw: '{{baseUrl}}',
            host: ['{{baseUrl}}'],
            path: [],
          },
        },
        response: [],
        item: items as any,
      } as any);
    });

    return collection;
  }

  /**
   * Convert JSON schema to example value
   */
  private static schemaToExample(schema: any): any {
    if (schema.$ref) {
      // Handle $ref - return empty object for now
      return {};
    }

    switch (schema.type) {
      case 'object':
        const obj: Record<string, any> = {};
        if (schema.properties) {
          Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
            obj[key] = this.schemaToExample(prop);
          });
        }
        return obj;
      case 'array':
        return schema.items ? [this.schemaToExample(schema.items)] : [];
      case 'string':
        if (schema.format === 'date-time') {
          return new Date().toISOString();
        }
        return 'string';
      case 'number':
      case 'integer':
        return 0;
      case 'boolean':
        return false;
      default:
        return null;
    }
  }
}

