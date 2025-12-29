import 'reflect-metadata';
import { z } from 'zod';
import { Validate } from './validate';

/**
 * IsRequired decorator
 * Marks a property as required
 */
export function IsRequired(target: any, propertyKey: string) {
  const existingRule = Reflect.getMetadata('bunara:validation', target)?.get(propertyKey);
  if (existingRule) {
    Validate(existingRule.refine(() => true, { message: 'Required' }))(target, propertyKey);
  } else {
    Validate(z.string().min(1, 'Required'))(target, propertyKey);
  }
}

/**
 * Min decorator
 * Sets minimum value/length
 */
export function Min(value: number) {
  return function (target: any, propertyKey: string) {
    const existingRule = Reflect.getMetadata('bunara:validation', target)?.get(propertyKey);
    if (existingRule) {
      Validate(existingRule.min(value, `Minimum value is ${value}`))(target, propertyKey);
    } else {
      Validate(z.number().min(value, `Minimum value is ${value}`))(target, propertyKey);
    }
  };
}

/**
 * Max decorator
 * Sets maximum value/length
 */
export function Max(value: number) {
  return function (target: any, propertyKey: string) {
    const existingRule = Reflect.getMetadata('bunara:validation', target)?.get(propertyKey);
    if (existingRule) {
      Validate(existingRule.max(value, `Maximum value is ${value}`))(target, propertyKey);
    } else {
      Validate(z.number().max(value, `Maximum value is ${value}`))(target, propertyKey);
    }
  };
}

/**
 * Email decorator
 * Validates email format
 */
export function Email(target: any, propertyKey: string) {
  Validate(z.string().email('Invalid email format'))(target, propertyKey);
}

/**
 * Length decorator
 * Sets string length constraints
 */
export function Length(min: number, max?: number) {
  return function (target: any, propertyKey: string) {
    if (max) {
      Validate(z.string().min(min, `Minimum length is ${min}`).max(max, `Maximum length is ${max}`))(target, propertyKey);
    } else {
      Validate(z.string().min(min, `Minimum length is ${min}`))(target, propertyKey);
    }
  };
}

/**
 * Pattern decorator
 * Validates against regex pattern
 */
export function Pattern(regex: RegExp, message?: string) {
  return function (target: any, propertyKey: string) {
    Validate(z.string().regex(regex, message || 'Invalid format'))(target, propertyKey);
  };
}

