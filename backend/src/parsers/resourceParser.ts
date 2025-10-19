import { BaseParser } from './baseParser';
import { GodotResource, ParseOptions } from '../types/godot.types';

/**
 * Parser for .tres resource files
 */
export class ResourceParser extends BaseParser<GodotResource> {
  parse(content: string, options?: ParseOptions): GodotResource {
    const metadata = this.extractMetadata(content);
    
    // Extract resource type from [gd_resource type="..."]
    const typeMatch = content.match(/\[gd_resource[^\]]*type="([^"]+)"/);
    const type = typeMatch?.[1] || 'Resource';

    const properties = this.extractProperties(content);

    const resource: GodotResource = {
      format: metadata.format || 3,
      type,
      uid: metadata.uid,
      properties,
    };

    if (options?.includeRaw) {
      resource.raw = content;
    }

    return resource;
  }

  serialize(data: GodotResource): string {
    let result = '[gd_resource';
    
    result += ` type="${data.type}"`;
    result += ` format=${data.format}`;
    
    if (data.uid) {
      result += ` uid="${data.uid}"`;
    }
    
    result += ']\n\n';

    // Properties
    for (const [key, value] of Object.entries(data.properties)) {
      result += `${key} = ${this.serializeValue(value)}\n`;
    }

    return result.trim();
  }

  validate(content: string): boolean {
    try {
      // Check if it starts with [gd_resource
      if (!content.includes('[gd_resource')) {
        return false;
      }
      
      // Try to parse
      this.parse(content);
      return true;
    } catch {
      return false;
    }
  }

  private extractProperties(content: string): Record<string, any> {
    const properties: Record<string, any> = {};
    
    // Find the end of the header
    const headerEnd = content.indexOf(']');
    if (headerEnd === -1) return properties;

    const propertiesText = content.slice(headerEnd + 1).trim();
    const lines = propertiesText.split('\n');

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith('[')) continue;

      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex > 0) {
        const key = trimmedLine.slice(0, equalIndex).trim();
        const value = trimmedLine.slice(equalIndex + 1).trim();
        properties[key] = this.parseValue(value);
      }
    }

    return properties;
  }

  private serializeValue(value: any): string {
    if (typeof value === 'string') {
      return `"${value}"`;
    }
    if (typeof value === 'boolean' || typeof value === 'number') {
      return String(value);
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  }
}

