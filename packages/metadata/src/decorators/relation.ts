import 'reflect-metadata';
import type { Constructor } from '@bunara/core';
import type { RelationMetadata, RelationType } from '../types';

const RELATION_METADATA_KEY = Symbol('bunara:relation');

export interface RelationOptions {
  type: RelationType;
  target: Constructor | string;
  inverseSide?: string;
  joinColumn?: string;
  joinTable?: string;
}

/**
 * Relation decorator
 * Defines a relationship between entities
 */
export function Relation(options: RelationOptions) {
  return function (target: any, propertyKey: string) {
    const existingMetadata = Reflect.getMetadata(RELATION_METADATA_KEY, target) || new Map();
    const metadata: RelationMetadata = {
      name: propertyKey,
      type: options.type,
      target: options.target,
      inverseSide: options.inverseSide,
      joinColumn: options.joinColumn,
      joinTable: options.joinTable,
    };
    existingMetadata.set(propertyKey, metadata);
    Reflect.defineMetadata(RELATION_METADATA_KEY, existingMetadata, target);
  };
}

export function getRelationMetadata(target: any): Map<string, RelationMetadata> {
  return Reflect.getMetadata(RELATION_METADATA_KEY, target) || new Map();
}

