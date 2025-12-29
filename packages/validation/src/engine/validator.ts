import { z } from 'zod';
import { getValidationMetadata } from '../decorators';
import type { ValidationResult, ValidationError } from '../types';

/**
 * Validation Engine
 * Executes validation rules using Zod
 */
export class Validator {
  /**
   * Validate an object against its class metadata
   */
  validate<T extends object>(target: T, instance: Partial<T>): ValidationResult {
    const metadata = getValidationMetadata(target);
    const errors: ValidationError[] = [];

    // Build Zod schema from metadata
    const schemaShape: Record<string, z.ZodTypeAny> = {};

    metadata.forEach((rule, propertyKey) => {
      schemaShape[propertyKey] = rule;
    });

    if (Object.keys(schemaShape).length === 0) {
      return { valid: true, errors: [] };
    }

    const schema = z.object(schemaShape);

    try {
      const validated = schema.parse(instance);
      return { valid: true, errors: [], data: validated };
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.errors.forEach((err) => {
          errors.push({
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
            value: err.input,
          });
        });
      }
      return { valid: false, errors };
    }
  }

  /**
   * Validate a single field
   */
  validateField(field: string, value: any, rule: z.ZodTypeAny): ValidationResult {
    try {
      const validated = rule.parse(value);
      return { valid: true, errors: [], data: validated };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors: ValidationError[] = error.errors.map((err) => ({
          field,
          message: err.message,
          code: err.code,
          value: err.input,
        }));
        return { valid: false, errors };
      }
      return {
        valid: false,
        errors: [{ field, message: 'Validation failed', code: 'unknown' }],
      };
    }
  }

  /**
   * Create a Zod schema from entity metadata
   */
  createSchemaFromMetadata(metadata: Map<string, z.ZodTypeAny>): z.ZodObject<any> {
    const shape: Record<string, z.ZodTypeAny> = {};
    metadata.forEach((rule, key) => {
      shape[key] = rule;
    });
    return z.object(shape);
  }
}

