import Joi from 'joi';
import { Request, Response, NextFunction } from 'express';

/**
 * Validation middleware factory
 */
export function validateRequest(schema: {
  body?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
}) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const validationErrors: string[] = [];

    // Validate body
    if (schema.body) {
      const { error } = schema.body.validate(req.body);
      if (error) {
        validationErrors.push(`Body: ${error.message}`);
      }
    }

    // Validate query
    if (schema.query) {
      const { error } = schema.query.validate(req.query);
      if (error) {
        validationErrors.push(`Query: ${error.message}`);
      }
    }

    // Validate params
    if (schema.params) {
      const { error } = schema.params.validate(req.params);
      if (error) {
        validationErrors.push(`Params: ${error.message}`);
      }
    }

    if (validationErrors.length > 0) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: validationErrors.join('; '),
      });
      return;
    }

    next();
  };
}

// Common validation schemas
export const schemas = {
  filePath: Joi.object({
    path: Joi.string()
      .required()
      .pattern(/^[^./]/) // Don't start with . or /
      .pattern(/^(?!.*\.\.)/) // No ..
      .message('Invalid file path'),
  }),

  fileCreate: Joi.object({
    path: Joi.string().required(),
    content: Joi.string().required(),
    type: Joi.string().valid('scene', 'script', 'resource', 'project', 'other'),
  }),

  fileUpdate: Joi.object({
    content: Joi.string().required(),
  }),

  fileMove: Joi.object({
    newPath: Joi.string().required(),
  }),
};

