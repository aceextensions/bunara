import { z } from '@bunara/validation';

// ISBN validation regex pattern (supports ISBN-10 and ISBN-13)
const ISBN_PATTERN = /^(?:ISBN(?:-1[03])?:? )?(?=[0-9X]{10}$|(?=(?:[0-9]+[- ]){3})[- 0-9X]{13}$|97[89][0-9]{10}$|(?=(?:[0-9]+[- ]){4})[- 0-9]{17}$)(?:97[89][- ]?)?[0-9]{1,5}[- ]?[0-9]+[- ]?[0-9]+[- ]?[0-9X]$/;

/**
 * Book Validator
 * Custom validation schemas for Book entity
 */
// Base schema without superRefine
const BookBaseSchema = z
  .object({
    title: z
      .string({ required_error: 'Title is required', invalid_type_error: 'Title must be a string' })
      .min(1, 'Title is required')
      .max(255, 'Title must be less than 255 characters'),
    isbn: z
      .union([
        z.string().min(1, 'ISBN cannot be empty. Please provide a valid ISBN or omit the field.').regex(ISBN_PATTERN, 'Invalid ISBN format. Please use ISBN-10 or ISBN-13 format.'),
        z.undefined(),
      ])
      .optional(),
    price: z
      .number({ invalid_type_error: 'Price must be a number' })
      .min(0, 'Price must be positive or zero')
      .optional()
      .or(z.null()),
    description: z
      .string()
      .max(5000, 'Description must be less than 5000 characters')
      .optional()
      .or(z.null()),
    authorId: z.string({ required_error: 'Author ID is required', invalid_type_error: 'Author ID must be a string' }).uuid('Invalid author ID. Must be a valid UUID.'),
    categoryIds: z
      .array(z.string().uuid('Invalid category ID. Must be a valid UUID.'))
      .optional(),
  })
  .strict(); // Use strict mode to catch extra fields

// Create schema with custom validation for empty strings
export const BookCreateSchema = BookBaseSchema.superRefine((data, ctx) => {
  // Custom validation to catch empty strings for optional fields
  // This ensures all validation errors are collected
  if (data.isbn === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['isbn'],
      message: 'ISBN cannot be empty. Please provide a valid ISBN or omit the field.',
    });
  }
});

// For updates, all fields are optional
export const BookUpdateSchema = BookBaseSchema.partial().superRefine((data: any, ctx: any) => {
  // Custom validation to catch empty strings for optional fields
  if (data.isbn === '') {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['isbn'],
      message: 'ISBN cannot be empty. Please provide a valid ISBN or omit the field.',
    });
  }
});

