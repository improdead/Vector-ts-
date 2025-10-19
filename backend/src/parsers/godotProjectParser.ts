import { BaseParser } from './baseParser';
import { GodotProjectConfig, ParseOptions } from '../types/godot.types';
import { parseIniFormat, serializeIniFormat } from '../utils/helpers';

/**
 * Parser for .godot project files
 */
export class GodotProjectParser extends BaseParser<GodotProjectConfig> {
  parse(content: string, options?: ParseOptions): GodotProjectConfig {
    const parsed = parseIniFormat(content);
    
    const config: GodotProjectConfig = {
      configVersion: parsed.config_version || parsed['']?.config_version || 5,
      ...parsed,
    };

    if (options?.includeRaw) {
      (config as any).raw = content;
    }

    return config;
  }

  serialize(data: GodotProjectConfig): string {
    const { configVersion, ...rest } = data;
    
    let result = '';
    
    // Add config_version at the top if not in a section
    if (configVersion) {
      result += `config_version=${configVersion}\n\n`;
    }
    
    // Serialize the rest as INI format
    result += serializeIniFormat(rest);
    
    return result;
  }

  validate(content: string): boolean {
    try {
      // Check if it has config_version
      if (!content.includes('config_version')) {
        return false;
      }
      
      // Try to parse
      this.parse(content);
      return true;
    } catch {
      return false;
    }
  }
}

