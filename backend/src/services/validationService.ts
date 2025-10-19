import { ParserService } from './parserService';
import { GodotFileType } from '../types/godot.types';
import { getFileType } from '../utils/helpers';

/**
 * Service for validating Godot files
 */
export class ValidationService {
  private parser: ParserService;

  constructor() {
    this.parser = new ParserService();
  }

  /**
   * Validate file content
   */
  validateContent(content: string, fileType: GodotFileType): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    try {
      // Use parser validation
      const isValid = this.parser.validate(content, fileType);
      
      if (!isValid) {
        errors.push(`Invalid ${fileType} file format`);
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    } catch (error: any) {
      return {
        valid: false,
        errors: [error.message || 'Validation failed'],
      };
    }
  }

  /**
   * Validate file path
   */
  validatePath(filePath: string): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Check for directory traversal
    if (filePath.includes('..')) {
      errors.push('Path cannot contain ".."');
    }

    // Check for absolute paths
    if (filePath.startsWith('/') || /^[a-zA-Z]:/.test(filePath)) {
      errors.push('Path must be relative');
    }

    // Check for valid characters
    if (/[<>:"|?*]/.test(filePath)) {
      errors.push('Path contains invalid characters');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate file extension matches type
   */
  validateFileType(filePath: string, expectedType: GodotFileType): {
    valid: boolean;
    errors: string[];
  } {
    const actualType = getFileType(filePath);
    const errors: string[] = [];

    if (actualType !== expectedType) {
      errors.push(
        `File extension does not match expected type. ` +
        `Expected: ${expectedType}, Got: ${actualType}`
      );
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Comprehensive file validation
   */
  validateFile(
    filePath: string,
    content: string,
    expectedType?: GodotFileType
  ): {
    valid: boolean;
    errors: string[];
  } {
    const allErrors: string[] = [];

    // Validate path
    const pathValidation = this.validatePath(filePath);
    allErrors.push(...pathValidation.errors);

    // Determine file type
    const fileType = getFileType(filePath);

    // Validate type if expected
    if (expectedType) {
      const typeValidation = this.validateFileType(filePath, expectedType);
      allErrors.push(...typeValidation.errors);
    }

    // Validate content
    const contentValidation = this.validateContent(content, fileType);
    allErrors.push(...contentValidation.errors);

    return {
      valid: allErrors.length === 0,
      errors: allErrors,
    };
  }
}

