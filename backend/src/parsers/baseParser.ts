import { ParseOptions } from '../types/godot.types';

/**
 * Base parser class for Godot files
 */
export abstract class BaseParser<T> {
  /**
   * Parse file content
   */
  abstract parse(content: string, options?: ParseOptions): T;

  /**
   * Serialize data back to file content
   */
  abstract serialize(data: T): string;

  /**
   * Validate file content
   */
  abstract validate(content: string): boolean;

  /**
   * Extract common metadata from content
   */
  protected extractMetadata(content: string): {
    format?: number;
    uid?: string;
    loadSteps?: number;
  } {
    const metadata: any = {};

    const formatMatch = content.match(/format[=\s]+(\d+)/);
    if (formatMatch) {
      metadata.format = parseInt(formatMatch[1], 10);
    }

    const uidMatch = content.match(/uid="([^"]+)"/);
    if (uidMatch) {
      metadata.uid = uidMatch[1];
    }

    const loadStepsMatch = content.match(/load_steps[=\s]+(\d+)/);
    if (loadStepsMatch) {
      metadata.loadSteps = parseInt(loadStepsMatch[1], 10);
    }

    return metadata;
  }

  /**
   * Parse properties from a line
   */
  protected parseProperties(line: string): Record<string, any> {
    const properties: Record<string, any> = {};
    
    // Match key=value pairs
    const propertyRegex = /(\w+)\s*=\s*([^,\]]+)/g;
    let match;

    while ((match = propertyRegex.exec(line)) !== null) {
      const key = match[1];
      let value: any = match[2].trim();

      // Parse value type
      value = this.parseValue(value);
      properties[key] = value;
    }

    return properties;
  }

  /**
   * Parse a value from string
   */
  protected parseValue(value: string): any {
    // Remove quotes
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      return value.slice(1, -1);
    }

    // Boolean
    if (value === 'true') return true;
    if (value === 'false') return false;

    // Number
    if (!isNaN(Number(value))) {
      return Number(value);
    }

    return value;
  }
}

