import type { Constructor } from '@bunara/core';

export type PropertyType = 'string' | 'number' | 'boolean' | 'date' | 'uuid' | 'json' | 'text';

export type RelationType = 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';

export interface PropertyMetadata {
  name: string;
  type: PropertyType;
  required?: boolean;
  primary?: boolean;
  unique?: boolean;
  default?: any;
  length?: number;
  nullable?: boolean;
}

export interface RelationMetadata {
  name: string;
  type: RelationType;
  target: Constructor | string;
  inverseSide?: string;
  joinColumn?: string;
  joinTable?: string;
}

export interface EntityMetadata {
  name: string;
  target: Constructor;
  tableName: string;
  properties: Map<string, PropertyMetadata>;
  relations: Map<string, RelationMetadata>;
  apiResource?: ApiResourceMetadata;
}

export interface ApiResourceMetadata {
  path?: string;
  operations?: string[];
  normalizationContext?: string[];
  denormalizationContext?: string[];
  paginationEnabled?: boolean;
  paginationItemsPerPage?: number;
}

export interface FieldMetadata {
  name: string;
  type: PropertyType;
  required: boolean;
  nullable: boolean;
  label?: string;
  description?: string;
  placeholder?: string;
  validation?: Record<string, any>;
  ui?: {
    component?: string;
    options?: Record<string, any>;
  };
}

export interface GridFieldMetadata {
  name: string;
  label: string;
  type: PropertyType;
  sortable: boolean;
  filterable: boolean;
  width?: number;
  align?: 'left' | 'center' | 'right';
}

