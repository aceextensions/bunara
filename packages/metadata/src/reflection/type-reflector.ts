import 'reflect-metadata';
import type { Constructor } from '@bunara/core';

/**
 * Type Reflector
 * Utilities for reflecting on TypeScript types
 */
export class TypeReflector {
  /**
   * Get design type metadata
   */
  static getDesignType(target: any, propertyKey: string): any {
    return Reflect.getMetadata('design:type', target, propertyKey);
  }

  /**
   * Get parameter types
   */
  static getParamTypes(target: any): any[] {
    return Reflect.getMetadata('design:paramtypes', target) || [];
  }

  /**
   * Get return type
   */
  static getReturnType(target: any, propertyKey: string): any {
    return Reflect.getMetadata('design:returntype', target, propertyKey);
  }

  /**
   * Get property type name
   */
  static getPropertyTypeName(target: any, propertyKey: string): string {
    const type = this.getDesignType(target, propertyKey);
    if (!type) {
      return 'unknown';
    }
    return type.name || 'unknown';
  }
}

