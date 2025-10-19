import { GodotFileType } from '../types/godot.types';

/**
 * Determine file type based on extension
 */
export function getFileType(filename: string): GodotFileType {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  switch (ext) {
    case 'tscn':
    case 'scn':
      return 'scene';
    case 'gd':
    case 'cs':
    case 'vs':
      return 'script';
    case 'tres':
    case 'res':
      return 'resource';
    case 'godot':
      return 'project';
    default:
      return 'other';
  }
}

/**
 * Validate Godot file path
 */
export function isValidGodotPath(filePath: string): boolean {
  // Prevent directory traversal attacks
  const normalizedPath = filePath.replace(/\\/g, '/');
  return !normalizedPath.includes('../') && !normalizedPath.startsWith('/');
}

/**
 * Parse INI-like format (used in .godot files)
 */
export function parseIniFormat(content: string): Record<string, any> {
  const result: Record<string, any> = {};
  let currentSection = '';
  
  const lines = content.split('\n');
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Skip comments and empty lines
    if (!trimmedLine || trimmedLine.startsWith(';') || trimmedLine.startsWith('#')) {
      continue;
    }
    
    // Section header [section_name]
    if (trimmedLine.startsWith('[') && trimmedLine.endsWith(']')) {
      currentSection = trimmedLine.slice(1, -1).trim();
      result[currentSection] = {};
      continue;
    }
    
    // Key-value pair
    const equalIndex = trimmedLine.indexOf('=');
    if (equalIndex > 0) {
      const key = trimmedLine.slice(0, equalIndex).trim();
      let value: any = trimmedLine.slice(equalIndex + 1).trim();
      
      // Try to parse value
      value = parseValue(value);
      
      if (currentSection) {
        result[currentSection][key] = value;
      } else {
        result[key] = value;
      }
    }
  }
  
  return result;
}

/**
 * Parse value from string
 */
function parseValue(value: string): any {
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
  
  // Dictionary/Object (basic parsing)
  if (value.startsWith('{') && value.endsWith('}')) {
    return value; // Keep as string for now, complex parsing needed
  }
  
  // Array (basic parsing)
  if (value.startsWith('[') && value.endsWith(']')) {
    return value; // Keep as string for now
  }
  
  return value;
}

/**
 * Serialize to INI format
 */
export function serializeIniFormat(data: Record<string, any>): string {
  let result = '';
  
  for (const [section, content] of Object.entries(data)) {
    if (typeof content === 'object' && content !== null && !Array.isArray(content)) {
      result += `[${section}]\n\n`;
      for (const [key, value] of Object.entries(content)) {
        result += `${key}=${serializeValue(value)}\n`;
      }
      result += '\n';
    }
  }
  
  return result.trim();
}

/**
 * Serialize value to string
 */
function serializeValue(value: any): string {
  if (typeof value === 'string') {
    // Add quotes if contains special characters
    if (value.includes(' ') || value.includes('=')) {
      return `"${value}"`;
    }
    return value;
  }
  
  if (typeof value === 'boolean' || typeof value === 'number') {
    return String(value);
  }
  
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  
  return String(value);
}

/**
 * Extract UID from Godot file
 */
export function extractUid(content: string): string | undefined {
  const uidMatch = content.match(/uid="([^"]+)"/);
  return uidMatch?.[1];
}

/**
 * Extract format version from Godot file
 */
export function extractFormat(content: string): number {
  const formatMatch = content.match(/format[=\s]+(\d+)/);
  return formatMatch ? parseInt(formatMatch[1], 10) : 3;
}

