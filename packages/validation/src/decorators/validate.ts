import 'reflect-metadata';
import type { ValidationRule } from '../types';

const VALIDATION_METADATA_KEY = Symbol('bunara:validation');

/**
 * Validate decorator
 * Adds validation rules to a property
 */
export function Validate(rule: ValidationRule) {
  return function (target: any, propertyKey: string) {
    const existingMetadata = Reflect.getMetadata(VALIDATION_METADATA_KEY, target) || new Map();
    existingMetadata.set(propertyKey, rule);
    Reflect.defineMetadata(VALIDATION_METADATA_KEY, existingMetadata, target);
  };
}

export function getValidationMetadata(target: any): Map<string, ValidationRule> {
  return Reflect.getMetadata(VALIDATION_METADATA_KEY, target) || new Map();
}

