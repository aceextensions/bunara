/**
 * @bunara/metadata - Metadata package for Bunara framework
 */

// Decorators
export { Entity, Property, Relation, ApiResource } from './decorators';
export type { EntityOptions, PropertyOptions, RelationOptions, ApiResourceOptions } from './decorators';

// Metadata Collector
export { MetadataCollector } from './collector';

// Type Reflection
export { TypeReflector } from './reflection';

// Types
export type {
  PropertyType,
  RelationType,
  PropertyMetadata,
  RelationMetadata,
  EntityMetadata,
  ApiResourceMetadata,
  FieldMetadata,
  GridFieldMetadata,
} from './types';

