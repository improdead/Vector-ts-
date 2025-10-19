import fs from 'fs/promises';
import path from 'path';
import { GodotFile, GodotFileError } from '../types/godot.types';
import { getFileType, isValidGodotPath } from '../utils/helpers';
import config from '../config/config';
import logger from '../middleware/logger';

/**
 * Service for file system operations
 */
export class FileSystemService {
  private projectPath: string;

  constructor(projectPath?: string) {
    this.projectPath = projectPath || config.godotProjectPath;
  }

  /**
   * Get absolute path for a relative project path
   */
  private getAbsolutePath(relativePath: string): string {
    if (!isValidGodotPath(relativePath)) {
      throw new GodotFileError(
        'Invalid file path',
        'INVALID_PATH',
        400
      );
    }
    // Map res://... to a path under the project root
    let rel = relativePath;
    if (rel.startsWith('res://')) {
      rel = rel.slice('res://'.length);
    }
    // Remove any leading ./ or / just in case
    rel = rel.replace(/^\.?\//, '');
    return path.join(this.projectPath, rel);
  }

  /**
   * Read file content
   */
  async readFile(filePath: string): Promise<string> {
    try {
      const absolutePath = this.getAbsolutePath(filePath);
      const content = await fs.readFile(absolutePath, 'utf-8');
      logger.info(`Read file: ${filePath}`);
      return content;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new GodotFileError(
          `File not found: ${filePath}`,
          'FILE_NOT_FOUND',
          404
        );
      }
      throw new GodotFileError(
        `Failed to read file: ${error.message}`,
        'READ_ERROR',
        500
      );
    }
  }

  /**
   * Write file content
   */
  async writeFile(filePath: string, content: string): Promise<void> {
    try {
      const absolutePath = this.getAbsolutePath(filePath);
      
      // Ensure directory exists
      await fs.mkdir(path.dirname(absolutePath), { recursive: true });
      
      await fs.writeFile(absolutePath, content, 'utf-8');
      logger.info(`Wrote file: ${filePath}`);
    } catch (error: any) {
      throw new GodotFileError(
        `Failed to write file: ${error.message}`,
        'WRITE_ERROR',
        500
      );
    }
  }

  /**
   * Delete file
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      const absolutePath = this.getAbsolutePath(filePath);
      await fs.unlink(absolutePath);
      logger.info(`Deleted file: ${filePath}`);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new GodotFileError(
          `File not found: ${filePath}`,
          'FILE_NOT_FOUND',
          404
        );
      }
      throw new GodotFileError(
        `Failed to delete file: ${error.message}`,
        'DELETE_ERROR',
        500
      );
    }
  }

  /**
   * Move/rename file
   */
  async moveFile(oldPath: string, newPath: string): Promise<void> {
    try {
      const absoluteOldPath = this.getAbsolutePath(oldPath);
      const absoluteNewPath = this.getAbsolutePath(newPath);
      
      // Ensure destination directory exists
      await fs.mkdir(path.dirname(absoluteNewPath), { recursive: true });
      
      await fs.rename(absoluteOldPath, absoluteNewPath);
      logger.info(`Moved file: ${oldPath} -> ${newPath}`);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new GodotFileError(
          `File not found: ${oldPath}`,
          'FILE_NOT_FOUND',
          404
        );
      }
      throw new GodotFileError(
        `Failed to move file: ${error.message}`,
        'MOVE_ERROR',
        500
      );
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(filePath: string): Promise<boolean> {
    try {
      const absolutePath = this.getAbsolutePath(filePath);
      await fs.access(absolutePath);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get file stats
   */
  async getFileStats(filePath: string): Promise<GodotFile> {
    try {
      const absolutePath = this.getAbsolutePath(filePath);
      const stats = await fs.stat(absolutePath);
      
      return {
        path: filePath,
        name: path.basename(filePath),
        type: getFileType(filePath),
        extension: path.extname(filePath),
        size: stats.size,
        lastModified: stats.mtime,
      };
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new GodotFileError(
          `File not found: ${filePath}`,
          'FILE_NOT_FOUND',
          404
        );
      }
      throw new GodotFileError(
        `Failed to get file stats: ${error.message}`,
        'STAT_ERROR',
        500
      );
    }
  }

  /**
   * List files in directory
   */
  async listFiles(
    dirPath: string = '',
    pattern?: string
  ): Promise<GodotFile[]> {
    try {
      const absolutePath = this.getAbsolutePath(dirPath);
      const entries = await fs.readdir(absolutePath, { withFileTypes: true });
      
      const files: GodotFile[] = [];
      
      for (const entry of entries) {
        if (entry.isFile()) {
          const relativePath = path.join(dirPath, entry.name);
          
          // Skip if pattern provided and doesn't match
          if (pattern && !entry.name.includes(pattern)) {
            continue;
          }
          
          try {
            const fileInfo = await this.getFileStats(relativePath);
            files.push(fileInfo);
          } catch (error) {
            logger.warn(`Failed to get stats for ${relativePath}:`, error);
          }
        } else if (entry.isDirectory()) {
          // Recursively list subdirectories
          const subFiles = await this.listFiles(
            path.join(dirPath, entry.name),
            pattern
          );
          files.push(...subFiles);
        }
      }
      
      return files;
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new GodotFileError(
          `Directory not found: ${dirPath}`,
          'DIRECTORY_NOT_FOUND',
          404
        );
      }
      throw new GodotFileError(
        `Failed to list files: ${error.message}`,
        'LIST_ERROR',
        500
      );
    }
  }
}

