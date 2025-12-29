import 'reflect-metadata';
import type { Constructor } from '@bunara/core';
import type { ApiResourceMetadata } from '../types';

const ENTITY_METADATA_KEY = Symbol('bunara:entity');

export interface EntityOptions {
  tableName?: string;
  apiResource?: ApiResourceMetadata;
}

/**
 * Entity decorator
 * Marks a class as an entity
 */
export function Entity(options?: EntityOptions) {
  return function <T extends Constructor>(target: T) {
    Reflect.defineMetadata(ENTITY_METADATA_KEY, {
      tableName: options?.tableName || target.name.toLowerCase() + 's',
      apiResource: options?.apiResource,
    }, target);
    return target;
  };
}

export function getEntityMetadata(target: Constructor): { tableName: string; apiResource?: ApiResourceMetadata } | undefined {
  return Reflect.getMetadata(ENTITY_METADATA_KEY, target);
}

