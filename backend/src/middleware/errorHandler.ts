import { Request, Response, NextFunction } from 'express';
import { GodotFileError } from '../types/godot.types';
import logger from './logger';

/**
 * Global error handler middleware
 */
export function errorHandler(
  err: Error | GodotFileError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Mark _next as intentionally unused to satisfy linter while preserving Express error-middleware arity
  void _next;
  // Log error
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Handle GodotFileError
  if (err instanceof GodotFileError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.code,
      message: err.message,
    });
    return;
  }

  // Handle generic errors
  const statusCode = (err as any).statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: 'INTERNAL_ERROR',
    message: err.message || 'An unexpected error occurred',
  });
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.path} not found`,
  });
}

