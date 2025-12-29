import type { Context } from 'hono';
import type { EntityMetadata } from '@bunara/metadata';
import { RouteGenerator } from '../generator';
import { RepositoryFactory, ValidatorRegistry } from '../utils';

/**
 * List handler - GET /api/{resource}
 */
export async function listHandler(c: Context, entity: EntityMetadata): Promise<Response> {
  try {
    const repository = RepositoryFactory.getRepository(entity);
    const params = RouteGenerator.parseQueryParams(c);
    
    const page = params.page || 1;
    const limit = params.limit || 30;
    const offset = (page - 1) * limit;

    // Build where clause from filters
    const where: any = {};
    if (params.filter) {
      Object.entries(params.filter).forEach(([key, value]) => {
        where[key] = value;
      });
    }

    // Build orderBy from sort
    const orderBy: any[] = [];
    if (params.sort) {
      const [field, direction] = params.sort.split(':');
      orderBy.push({
        field,
        direction: direction?.toUpperCase() || 'ASC',
      });
    }

    const [data, total] = await Promise.all([
      repository.find({
        where: Object.keys(where).length > 0 ? where : undefined,
        orderBy: orderBy.length > 0 ? orderBy : undefined,
        limit,
        offset,
      }),
      repository.count({
        where: Object.keys(where).length > 0 ? where : undefined,
      }),
    ]);

    return c.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('List handler error:', error);
    return c.json({ error: error.message }, 500);
  }
}

/**
 * Read handler - GET /api/{resource}/:id
 */
export async function readHandler(c: Context, entity: EntityMetadata): Promise<Response> {
  try {
    const id = c.req.param('id');
    const repository = RepositoryFactory.getRepository(entity);
    
    const data = await repository.findById(id);
    
    if (!data) {
      return c.json({ error: 'Resource not found' }, 404);
    }

    return c.json(data);
  } catch (error: any) {
    console.error('Read handler error:', error);
    if (error.message?.includes('not found') || error.code === 'P2025') {
      return c.json({ error: 'Resource not found' }, 404);
    }
    return c.json({ error: error.message }, 500);
  }
}

/**
 * Transform relation fields for Prisma
 * Converts authorId -> author: { connect: { id: authorId } }
 * Handles both camelCase (authorId) and snake_case (author_id) foreign key names
 */
function transformRelationsForPrisma(data: any, entity: EntityMetadata): any {
  const transformed = { ...data };
  const relations = entity.relations || new Map();

  // Process each relation from metadata
  relations.forEach((relation, fieldName) => {
    // Skip if relation is already in correct format
    if (transformed[fieldName] && typeof transformed[fieldName] === 'object') {
      if (transformed[fieldName].connect || transformed[fieldName].create || transformed[fieldName].connectOrCreate) {
        // Already in correct Prisma format, keep it as is
        return;
      }
    }

    // Try different foreign key field name formats
    const camelCaseFk = `${fieldName}Id`; // authorId
    const snakeCaseFk = relation.joinColumn || `${fieldName}_id`; // author_id
    
    let fkValue: any = undefined;
    let fkFieldName: string | null = null;

    // Check camelCase first (most common in API requests)
    if (transformed[camelCaseFk] !== undefined && transformed[camelCaseFk] !== null) {
      fkValue = transformed[camelCaseFk];
      fkFieldName = camelCaseFk;
    }
    // Then check snake_case (from joinColumn)
    else if (transformed[snakeCaseFk] !== undefined && transformed[snakeCaseFk] !== null) {
      fkValue = transformed[snakeCaseFk];
      fkFieldName = snakeCaseFk;
    }

    if (fkValue !== undefined && fkFieldName) {
      // Remove the foreign key field
      delete transformed[fkFieldName];
      
      // Convert to Prisma relation syntax
      transformed[fieldName] = {
        connect: { id: fkValue },
      };
    }
  });

  // Fallback: Also handle common patterns that might not be in metadata
  // Check for any field ending with "Id" that could be a relation
  // This handles cases where the relation metadata might not be complete
  Object.keys(transformed).forEach((key) => {
    // Skip if already processed or if it's a relation field
    if (key.endsWith('Id') && key.length > 2 && !transformed[key].connect) {
      const relationName = key.slice(0, -2); // Remove "Id" suffix (e.g., "authorId" -> "author")
      const relationField = relationName.charAt(0).toLowerCase() + relationName.slice(1); // lowercase first letter
      
      // Only transform if:
      // 1. The relation field doesn't already exist as a relation object
      // 2. The value is not null/undefined
      // 3. It matches a known relation OR we haven't found it in metadata yet
      if (
        (!transformed[relationField] || typeof transformed[relationField] !== 'object' || !transformed[relationField].connect) &&
        transformed[key] !== undefined &&
        transformed[key] !== null
      ) {
        // Check if this matches a known relation
        const isKnownRelation = Array.from(relations.keys()).some(
          (relName) => relName.toLowerCase() === relationField.toLowerCase()
        );
        
        if (isKnownRelation) {
          const fkValue = transformed[key];
          delete transformed[key];
          transformed[relationField] = {
            connect: { id: fkValue },
          };
        }
      }
    }
  });

  return transformed;
}

/**
 * Validate required relations are provided
 */
function validateRequiredRelations(data: any, entity: EntityMetadata): { valid: boolean; missing: string[] } {
  const relations = entity.relations || new Map();
  const missing: string[] = [];

  relations.forEach((relation, fieldName) => {
    // Check if relation is required (many-to-one relations typically require the foreign key)
    if (relation.type === 'many-to-one' || relation.type === 'one-to-one') {
      const camelCaseFk = `${fieldName}Id`;
      const snakeCaseFk = relation.joinColumn || `${fieldName}_id`;
      const hasRelation = data[fieldName] && typeof data[fieldName] === 'object';
      const hasFk = data[camelCaseFk] !== undefined || data[snakeCaseFk] !== undefined;

      if (!hasRelation && !hasFk) {
        missing.push(fieldName);
      }
    }
  });

  return { valid: missing.length === 0, missing };
}

/**
 * Create handler - POST /api/{resource}
 */
export async function createHandler(c: Context, entity: EntityMetadata): Promise<Response> {
  try {
    const body = await c.req.json();
    const repository = RepositoryFactory.getRepository(entity);
    
    // Remove id, createdAt, updatedAt from body if present (they're auto-generated)
    const { id, createdAt, updatedAt, ...createData } = body;
    
    // Validate using entity-specific validator if available
    const validator = ValidatorRegistry.getCreateValidator(entity.name);
    if (validator) {
      try {
        // Use safeParse to get all validation errors at once
        const result = validator.safeParse(createData);
        if (!result.success) {
          return c.json({
            error: 'Validation failed',
            message: 'Invalid input data',
            details: result.error.errors.map((err: any) => ({
              field: err.path.join('.'),
              message: err.message,
              code: err.code,
            })),
          }, 400);
        }
        // Use validated data (this handles type coercion if needed)
        Object.assign(createData, result.data);
      } catch (validationError: any) {
        // Fallback for unexpected errors
        console.error('Unexpected validation error:', validationError);
        if (validationError.errors) {
          return c.json({
            error: 'Validation failed',
            message: 'Invalid input data',
            details: validationError.errors.map((err: any) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          }, 400);
        }
        throw validationError;
      }
    }
    
    // Validate required relations
    const relationValidation = validateRequiredRelations(createData, entity);
    if (!relationValidation.valid) {
      return c.json({
        error: 'Validation failed',
        message: 'Required relations are missing',
        missingRelations: relationValidation.missing,
        hint: `Please provide ${relationValidation.missing.map(r => `"${r}Id"`).join(' or ')} in your request`,
      }, 400);
    }
    
    // Transform relation fields (e.g., authorId -> author: { connect: { id: ... } })
    const transformedData = transformRelationsForPrisma(createData, entity);
    
    // Debug logging in development
    if (process.env.NODE_ENV === 'development') {
      console.log('[Create Handler] Entity:', entity.name);
      console.log('[Create Handler] Original data:', JSON.stringify(createData, null, 2));
      console.log('[Create Handler] Relations:', Array.from((entity.relations || new Map()).keys()));
      console.log('[Create Handler] Transformed data:', JSON.stringify(transformedData, null, 2));
    }
    
    // Create entity in database
    const created = await repository.create(transformedData);

    return c.json(created, 201);
  } catch (error: any) {
    console.error('Create handler error:', error);
    // Handle Zod validation errors
    if (error.name === 'ZodError' && error.errors) {
      return c.json({
        error: 'Validation failed',
        message: 'Invalid input data',
        details: error.errors.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      }, 400);
    }
    if (error.name === 'ValidationError' || error.code === 'P2002') {
      // P2002 is Prisma unique constraint error
      return c.json({ 
        error: 'Validation failed', 
        details: error.meta || error.errors || error.message 
      }, 400);
    }
    // Handle Prisma relation errors
    if (error.message?.includes('Argument') && error.message?.includes('is missing')) {
      const relationMatch = error.message.match(/Argument `(\w+)` is missing/);
      if (relationMatch) {
        const relationName = relationMatch[1];
        return c.json({
          error: 'Validation failed',
          message: `Required relation "${relationName}" is missing`,
          hint: `Please provide "${relationName}Id" in your request body`,
        }, 400);
      }
    }
    return c.json({ error: error.message || 'Failed to create resource' }, 500);
  }
}

/**
 * Update handler - PUT/PATCH /api/{resource}/:id
 */
export async function updateHandler(c: Context, entity: EntityMetadata): Promise<Response> {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const repository = RepositoryFactory.getRepository(entity);
    
    // Remove id, createdAt, updatedAt from body (they shouldn't be updated manually)
    const { id: _, createdAt, updatedAt, ...updateData } = body;
    
    // Validate using entity-specific validator if available
    const validator = ValidatorRegistry.getUpdateValidator(entity.name);
    if (validator && Object.keys(updateData).length > 0) {
      try {
        validator.parse(updateData);
      } catch (validationError: any) {
        if (validationError.errors) {
          return c.json({
            error: 'Validation failed',
            message: 'Invalid input data',
            details: validationError.errors.map((err: any) => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          }, 400);
        }
        throw validationError;
      }
    }
    
    // Update entity in database
    const updated = await repository.update(id, updateData);
    
    if (!updated) {
      return c.json({ error: 'Resource not found' }, 404);
    }

    return c.json(updated);
  } catch (error: any) {
    console.error('Update handler error:', error);
    // Handle Zod validation errors
    if (error.name === 'ZodError' && error.errors) {
      return c.json({
        error: 'Validation failed',
        message: 'Invalid input data',
        details: error.errors.map((err: any) => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      }, 400);
    }
    if (error.code === 'P2025') {
      return c.json({ error: 'Resource not found' }, 404);
    }
    if (error.name === 'ValidationError' || error.code === 'P2002') {
      return c.json({ 
        error: 'Validation failed', 
        details: error.meta || error.errors || error.message 
      }, 400);
    }
    return c.json({ error: error.message || 'Failed to update resource' }, 500);
  }
}

/**
 * Delete handler - DELETE /api/{resource}/:id
 */
export async function deleteHandler(c: Context, entity: EntityMetadata): Promise<Response> {
  try {
    const id = c.req.param('id');
    const repository = RepositoryFactory.getRepository(entity);
    
    const deleted = await repository.delete(id);
    
    if (!deleted) {
      return c.json({ error: 'Resource not found' }, 404);
    }

    return c.body(null, 204);
  } catch (error: any) {
    console.error('Delete handler error:', error);
    if (error.code === 'P2025') {
      return c.json({ error: 'Resource not found' }, 404);
    }
    return c.json({ error: error.message || 'Failed to delete resource' }, 500);
  }
}

