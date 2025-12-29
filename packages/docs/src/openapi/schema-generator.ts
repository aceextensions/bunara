import type { EntityMetadata, PropertyMetadata, RelationMetadata } from '@bunara/metadata';
import type { OpenAPISpec, OpenAPIOptions } from '../types';

/**
 * OpenAPI Schema Generator
 * Generates OpenAPI 3.0 specification from entity metadata
 */
export class OpenAPISchemaGenerator {
  /**
   * Generate OpenAPI spec from entities
   */
  static generate(
    entities: EntityMetadata[],
    options: OpenAPIOptions = {}
  ): OpenAPISpec {
    const {
      title = 'Bunara API',
      version = '1.0.0',
      description = 'Auto-generated API documentation',
      servers = [{ url: 'http://localhost:3000', description: 'Development server' }],
      basePath = '/api',
    } = options;

    const spec: OpenAPISpec = {
      openapi: '3.0.0',
      info: {
        title,
        version,
        description,
      },
      servers,
      paths: {},
      components: {
        schemas: {},
      },
      tags: [],
    };

    // Generate paths and schemas for each entity
    entities.forEach((entity) => {
      const resourcePath = entity.apiResource?.path || `${basePath}/${entity.tableName}`;
      
      // Add tag
      spec.tags!.push({
        name: entity.name,
        description: `Operations for ${entity.name}`,
      });

      // Generate schema
      spec.components!.schemas![entity.name] = this.generateSchema(entity);
      spec.components!.schemas![`${entity.name}Input`] = this.generateInputSchema(entity);

      // Generate paths
      const operations = entity.apiResource?.operations || ['list', 'read', 'create', 'update', 'delete'];
      
      if (operations.includes('list')) {
        spec.paths[resourcePath] = {
          get: this.generateListOperation(entity, resourcePath),
        };
      }

      if (operations.includes('read')) {
        spec.paths[`${resourcePath}/{id}`] = {
          get: this.generateReadOperation(entity, resourcePath),
        };
      }

      if (operations.includes('create')) {
        if (!spec.paths[resourcePath]) {
          spec.paths[resourcePath] = {};
        }
        spec.paths[resourcePath].post = this.generateCreateOperation(entity, resourcePath);
      }

      if (operations.includes('update')) {
        if (!spec.paths[`${resourcePath}/{id}`]) {
          spec.paths[`${resourcePath}/{id}`] = {};
        }
        spec.paths[`${resourcePath}/{id}`].put = this.generateUpdateOperation(entity, resourcePath);
        spec.paths[`${resourcePath}/{id}`].patch = this.generatePatchOperation(entity, resourcePath);
      }

      if (operations.includes('delete')) {
        if (!spec.paths[`${resourcePath}/{id}`]) {
          spec.paths[`${resourcePath}/{id}`] = {};
        }
        spec.paths[`${resourcePath}/{id}`].delete = this.generateDeleteOperation(entity, resourcePath);
      }

      // Field metadata endpoints
      spec.paths[`${resourcePath}/fields`] = {
        get: {
          tags: [entity.name],
          summary: `Get field metadata for ${entity.name}`,
          description: `Returns field metadata for form generation`,
          responses: {
            '200': {
              description: 'Field metadata',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    additionalProperties: true,
                  },
                },
              },
            },
          },
        },
      };

      spec.paths[`${resourcePath}/fields/grid`] = {
        get: {
          tags: [entity.name],
          summary: `Get grid field metadata for ${entity.name}`,
          description: `Returns grid field metadata for table configuration`,
          responses: {
            '200': {
              description: 'Grid field metadata',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                    },
                  },
                },
              },
            },
          },
        },
      };
    });

    return spec;
  }

  /**
   * Generate schema for an entity
   */
  private static generateSchema(entity: EntityMetadata): any {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    entity.properties.forEach((prop: PropertyMetadata) => {
      properties[prop.name] = this.propertyToSchema(prop);
      if (prop.required) {
        required.push(prop.name);
      }
    });

    return {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
    };
  }

  /**
   * Generate input schema (without id, timestamps)
   * Includes relation foreign keys (e.g., authorId)
   */
  private static generateInputSchema(entity: EntityMetadata): any {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    // Add regular properties (skip id, createdAt, updatedAt)
    entity.properties.forEach((prop: PropertyMetadata) => {
      // Skip id, createdAt, updatedAt for input
      if (prop.name === 'id' || prop.name === 'createdAt' || prop.name === 'updatedAt') {
        return;
      }
      properties[prop.name] = this.propertyToSchema(prop);
      if (prop.required) {
        required.push(prop.name);
      }
    });

    // Add relation foreign keys (e.g., authorId for author relation)
    entity.relations.forEach((relation: RelationMetadata, fieldName: string) => {
      // For many-to-one and one-to-one relations, add the foreign key field
      if (relation.type === 'many-to-one' || relation.type === 'one-to-one') {
        // Use camelCase format (e.g., authorId)
        const fkFieldName = `${fieldName}Id`;
        properties[fkFieldName] = {
          type: 'string',
          format: 'uuid',
          description: `Foreign key to ${relation.target} (${fieldName} relation)`,
        };
        // Mark as required (since Prisma requires it for non-nullable relations)
        required.push(fkFieldName);
      }
      // For many-to-many relations, we might want to add categoryIds array
      else if (relation.type === 'many-to-many') {
        const fkFieldName = `${fieldName}Ids`;
        properties[fkFieldName] = {
          type: 'array',
          items: {
            type: 'string',
            format: 'uuid',
          },
          description: `Array of ${relation.target} IDs (${fieldName} relation)`,
        };
        // Many-to-many relations are typically optional
      }
    });

    return {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
    };
  }

  /**
   * Convert property metadata to OpenAPI schema
   */
  private static propertyToSchema(prop: PropertyMetadata): any {
    const schema: any = {};

    switch (prop.type) {
      case 'string':
      case 'text':
      case 'uuid':
        schema.type = 'string';
        if (prop.length) {
          schema.maxLength = prop.length;
        }
        break;
      case 'number':
        schema.type = 'number';
        break;
      case 'boolean':
        schema.type = 'boolean';
        break;
      case 'date':
        schema.type = 'string';
        schema.format = 'date-time';
        break;
      case 'json':
        schema.type = 'object';
        schema.additionalProperties = true;
        break;
      default:
        schema.type = 'string';
    }

    if (prop.nullable) {
      schema.nullable = true;
    }

    return schema;
  }

  /**
   * Generate list operation
   */
  private static generateListOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `List ${entity.name}`,
      description: `Get a list of ${entity.name} resources`,
      parameters: [
        {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', default: 1 },
          description: 'Page number',
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 30 },
          description: 'Items per page',
        },
        {
          name: 'sort',
          in: 'query',
          schema: { type: 'string' },
          description: 'Sort field and direction (e.g., "title:asc")',
        },
      ],
      responses: {
        '200': {
          description: 'List of resources',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  data: {
                    type: 'array',
                    items: { $ref: `#/components/schemas/${entity.name}` },
                  },
                  pagination: {
                    type: 'object',
                    properties: {
                      page: { type: 'integer' },
                      limit: { type: 'integer' },
                      total: { type: 'integer' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    };
  }

  /**
   * Generate read operation
   */
  private static generateReadOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `Get ${entity.name} by ID`,
      description: `Get a single ${entity.name} resource by ID`,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: `${entity.name} ID`,
        },
      ],
      responses: {
        '200': {
          description: 'Resource found',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${entity.name}` },
            },
          },
        },
        '404': {
          description: 'Resource not found',
        },
      },
    };
  }

  /**
   * Generate create operation
   */
  private static generateCreateOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `Create ${entity.name}`,
      description: `Create a new ${entity.name} resource`,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: `#/components/schemas/${entity.name}Input` },
          },
        },
      },
      responses: {
        '201': {
          description: 'Resource created',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${entity.name}` },
            },
          },
        },
        '400': {
          description: 'Validation error',
        },
      },
    };
  }

  /**
   * Generate update operation
   */
  private static generateUpdateOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `Update ${entity.name}`,
      description: `Update a ${entity.name} resource (full update)`,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: `#/components/schemas/${entity.name}Input` },
          },
        },
      },
      responses: {
        '200': {
          description: 'Resource updated',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${entity.name}` },
            },
          },
        },
        '404': {
          description: 'Resource not found',
        },
        '400': {
          description: 'Validation error',
        },
      },
    };
  }

  /**
   * Generate patch operation
   */
  private static generatePatchOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `Partially update ${entity.name}`,
      description: `Partially update a ${entity.name} resource`,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              additionalProperties: true,
            },
          },
        },
      },
      responses: {
        '200': {
          description: 'Resource updated',
          content: {
            'application/json': {
              schema: { $ref: `#/components/schemas/${entity.name}` },
            },
          },
        },
        '404': {
          description: 'Resource not found',
        },
        '400': {
          description: 'Validation error',
        },
      },
    };
  }

  /**
   * Generate delete operation
   */
  private static generateDeleteOperation(entity: EntityMetadata, path: string): any {
    return {
      tags: [entity.name],
      summary: `Delete ${entity.name}`,
      description: `Delete a ${entity.name} resource`,
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
        },
      ],
      responses: {
        '204': {
          description: 'Resource deleted',
        },
        '404': {
          description: 'Resource not found',
        },
      },
    };
  }
}

