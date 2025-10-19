import { FileSystemService } from './fileSystemService';
import { ParserService } from './parserService';
import {
  GodotProjectConfig,
  ProjectInfo,
  GodotFile,
  GodotFileError,
} from '../types/godot.types';
import { getFileType } from '../utils/helpers';
import logger from '../middleware/logger';

/**
 * Service for managing Godot project
 */
export class ProjectService {
  private fileSystem: FileSystemService;
  private parser: ParserService;

  constructor(projectPath?: string) {
    this.fileSystem = new FileSystemService(projectPath);
    this.parser = new ParserService();
  }

  /**
   * Get project information
   */
  async getProjectInfo(): Promise<ProjectInfo> {
    try {
      // Find project.godot file
      const projectFiles = await this.fileSystem.listFiles('', '.godot');
      const projectFile = projectFiles.find(f => f.name === 'project.godot');

      if (!projectFile) {
        throw new GodotFileError(
          'No project.godot file found',
          'PROJECT_NOT_FOUND',
          404
        );
      }

      // Parse project file
      const content = await this.fileSystem.readFile(projectFile.path);
      const config = this.parser.parse<GodotProjectConfig>(
        content,
        'project'
      ) as GodotProjectConfig;

      // Get all project files
      const allFiles = await this.fileSystem.listFiles();
      
      const scenes = allFiles
        .filter(f => getFileType(f.name) === 'scene')
        .map(f => f.path);
      
      const scripts = allFiles
        .filter(f => getFileType(f.name) === 'script')
        .map(f => f.path);
      
      const resources = allFiles
        .filter(f => getFileType(f.name) === 'resource')
        .map(f => f.path);

      return {
        name: config.application?.name || 'Untitled Project',
        path: projectFile.path,
        configVersion: config.configVersion,
        scenes,
        scripts,
        resources,
      };
    } catch (error) {
      if (error instanceof GodotFileError) {
        throw error;
      }
      logger.error('Failed to get project info:', error);
      throw new GodotFileError(
        'Failed to load project information',
        'PROJECT_LOAD_ERROR',
        500
      );
    }
  }

  /**
   * Update project settings
   */
  async updateProjectSettings(
    updates: Partial<GodotProjectConfig>
  ): Promise<GodotProjectConfig> {
    try {
      // Find project.godot file
      const projectFiles = await this.fileSystem.listFiles('', '.godot');
      const projectFile = projectFiles.find(f => f.name === 'project.godot');

      if (!projectFile) {
        throw new GodotFileError(
          'No project.godot file found',
          'PROJECT_NOT_FOUND',
          404
        );
      }

      // Read and parse current config
      const content = await this.fileSystem.readFile(projectFile.path);
      const currentConfig = this.parser.parse<GodotProjectConfig>(
        content,
        'project'
      ) as GodotProjectConfig;

      // Merge updates
      const updatedConfig: GodotProjectConfig = {
        ...currentConfig,
        ...updates,
        configVersion: currentConfig.configVersion, // Don't change version
      };

      // Serialize and write
      const newContent = this.parser.serialize(updatedConfig, 'project');
      await this.fileSystem.writeFile(projectFile.path, newContent);

      logger.info('Updated project settings');
      return updatedConfig;
    } catch (error) {
      if (error instanceof GodotFileError) {
        throw error;
      }
      logger.error('Failed to update project settings:', error);
      throw new GodotFileError(
        'Failed to update project settings',
        'PROJECT_UPDATE_ERROR',
        500
      );
    }
  }

  /**
   * Get all files of specific type
   */
  async getFilesByType(type: string): Promise<GodotFile[]> {
    const allFiles = await this.fileSystem.listFiles();
    return allFiles.filter(f => f.type === type);
  }

  /**
   * Validate project structure
   */
  async validateProject(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    try {
      // Check for project.godot
      const projectFiles = await this.fileSystem.listFiles('', '.godot');
      const hasProjectFile = projectFiles.some(f => f.name === 'project.godot');

      if (!hasProjectFile) {
        errors.push('Missing project.godot file');
      }

      // Try to parse project file if it exists
      if (hasProjectFile) {
        const projectFile = projectFiles.find(f => f.name === 'project.godot');
        if (projectFile) {
          try {
            const content = await this.fileSystem.readFile(projectFile.path);
            const isValid = this.parser.validate(content, 'project');
            if (!isValid) {
              errors.push('Invalid project.godot format');
            }
          } catch {
            errors.push('Failed to parse project.godot');
          }
        }
      }

      return {
        valid: errors.length === 0,
        errors,
      };
    } catch (error) {
      logger.error('Failed to validate project:', error);
      return {
        valid: false,
        errors: ['Failed to validate project structure'],
      };
    }
  }
}

