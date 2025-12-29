import 'reflect-metadata';
import type { PropertyMetadata, PropertyType } from '../types';

const PROPERTY_METADATA_KEY = Symbol('bunara:property');

export interface PropertyOptions {
  type: PropertyType;
  required?: boolean;
  primary?: boolean;
  unique?: boolean;
  default?: any;
  length?: number;
  nullable?: boolean;
}

/**
 * Property decorator
 * Defines a property on an entity
 */
export function Property(options: PropertyOptions) {
  return function (target: any, propertyKey: string) {
    const existingMetadata = Reflect.getMetadata(PROPERTY_METADATA_KEY, target) || new Map();
    const metadata: PropertyMetadata = {
      name: propertyKey,
      type: options.type,
      required: options.required ?? false,
      primary: options.primary ?? false,
      unique: options.unique ?? false,
      default: options.default,
      length: options.length,
      nullable: options.nullable ?? true,
    };
    existingMetadata.set(propertyKey, metadata);
    Reflect.defineMetadata(PROPERTY_METADATA_KEY, existingMetadata, target);
  };
}

export function getPropertyMetadata(target: any): Map<string, PropertyMetadata> {
  return Reflect.getMetadata(PROPERTY_METADATA_KEY, target) || new Map();
}

