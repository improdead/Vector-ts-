import { GodotProjectParser } from '../parsers/godotProjectParser';
import { SceneParser } from '../parsers/sceneParser';
import { ResourceParser } from '../parsers/resourceParser';
import { BaseParser } from '../parsers/baseParser';
import { GodotFileType, ParseOptions } from '../types/godot.types';
import { getFileType } from '../utils/helpers';

/**
 * Service to route parsing to appropriate parser
 */
export class ParserService {
  private projectParser: GodotProjectParser;
  private sceneParser: SceneParser;
  private resourceParser: ResourceParser;

  constructor() {
    this.projectParser = new GodotProjectParser();
    this.sceneParser = new SceneParser();
    this.resourceParser = new ResourceParser();
  }

  /**
   * Get parser for file type
   */
  getParser(fileType: GodotFileType): BaseParser<any> | null {
    switch (fileType) {
      case 'project':
        return this.projectParser;
      case 'scene':
        return this.sceneParser;
      case 'resource':
        return this.resourceParser;
      case 'script':
      case 'other':
        return null; // Scripts are plain text, no parsing needed
      default:
        return null;
    }
  }

  /**
   * Get parser by file path
   */
  getParserByPath(filePath: string): BaseParser<any> | null {
    const fileType = getFileType(filePath);
    return this.getParser(fileType);
  }

  /**
   * Parse file content
   */
  parse<T>(
    content: string,
    fileType: GodotFileType,
    options?: ParseOptions
  ): T | string {
    const parser = this.getParser(fileType);
    
    if (!parser) {
      // Return raw content for scripts and other files
      return content as any;
    }

    return parser.parse(content, options);
  }

  /**
   * Serialize data to file content
   */
  serialize(data: any, fileType: GodotFileType): string {
    const parser = this.getParser(fileType);
    
    if (!parser) {
      // Return as-is for scripts and other files
      return typeof data === 'string' ? data : JSON.stringify(data);
    }

    return parser.serialize(data);
  }

  /**
   * Validate file content
   */
  validate(content: string, fileType: GodotFileType): boolean {
    const parser = this.getParser(fileType);
    
    if (!parser) {
      // Scripts and other files are always valid
      return true;
    }

    return parser.validate(content);
  }
}

