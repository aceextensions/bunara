import type { z } from '@bunara/validation';

/**
 * Validator Registry
 * Maps entity names to their validation schemas
 */
export class ValidatorRegistry {
  private static validators = new Map<string, { create: z.ZodSchema; update: z.ZodSchema }>();

  /**
   * Register validators for an entity
   */
  static register(
    entityName: string,
    createSchema: z.ZodSchema,
    updateSchema: z.ZodSchema
  ): void {
    this.validators.set(entityName.toLowerCase(), { create: createSchema, update: updateSchema });
  }

  /**
   * Get create validator for an entity
   */
  static getCreateValidator(entityName: string): z.ZodSchema | null {
    const validators = this.validators.get(entityName.toLowerCase());
    return validators?.create || null;
  }

  /**
   * Get update validator for an entity
   */
  static getUpdateValidator(entityName: string): z.ZodSchema | null {
    const validators = this.validators.get(entityName.toLowerCase());
    return validators?.update || null;
  }

  /**
   * Check if validator exists for an entity
   */
  static hasValidator(entityName: string): boolean {
    return this.validators.has(entityName.toLowerCase());
  }

  /**
   * Clear all validators
   */
  static clear(): void {
    this.validators.clear();
  }
}

