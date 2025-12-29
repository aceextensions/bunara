import type { z } from 'zod';

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: any;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  data?: any;
}

export type ValidationRule = z.ZodTypeAny;

export interface ValidationContext {
  field: string;
  value: any;
  entity?: any;
}

