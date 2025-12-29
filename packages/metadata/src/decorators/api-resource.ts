import type { Constructor } from '@bunara/core';
import type { ApiResourceMetadata } from '../types';
import { getEntityMetadata } from './entity';

export interface ApiResourceOptions {
  path?: string;
  operations?: string[];
  normalizationContext?: string[];
  denormalizationContext?: string[];
  paginationEnabled?: boolean;
  paginationItemsPerPage?: number;
}

/**
 * ApiResource decorator
 * Configures API resource settings for an entity
 */
export function ApiResource(options?: ApiResourceOptions) {
  return function <T extends Constructor>(target: T) {
    const entityMetadata = getEntityMetadata(target);
    if (entityMetadata) {
      entityMetadata.apiResource = {
        path: options?.path,
        operations: options?.operations,
        normalizationContext: options?.normalizationContext,
        denormalizationContext: options?.denormalizationContext,
        paginationEnabled: options?.paginationEnabled ?? true,
        paginationItemsPerPage: options?.paginationItemsPerPage ?? 30,
      };
    }
    return target;
  };
}

