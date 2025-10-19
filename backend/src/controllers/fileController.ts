import { Request, Response, NextFunction } from 'express';
import { FileSystemService } from '../services/fileSystemService';
import { ParserService } from '../services/parserService';
import { ValidationService } from '../services/validationService';
import {
  ApiResponse,
  FileListResponse,
  FileCreateRequest,
  FileUpdateRequest,
  FileMoveRequest,
  GodotFileError,
} from '../types/godot.types';
import { getFileType } from '../utils/helpers';

const fileSystem = new FileSystemService();
const parser = new ParserService();
const validator = new ValidationService();

/**
 * List all files
 */
export async function listFiles(
  req: Request,
  res: Response<ApiResponse<FileListResponse>>,
  next: NextFunction
): Promise<void> {
  try {
    const { pattern } = req.query;
    const files = await fileSystem.listFiles('', pattern as string);

    res.json({
      success: true,
      data: {
        files,
        totalCount: files.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get file content
 */
export async function getFile(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const { parsed } = req.query;

    const content = await fileSystem.readFile(filePath);
    const fileType = getFileType(filePath);

    let responseData: any = content;

    // Parse if requested
    if (parsed === 'true') {
      responseData = parser.parse(content, fileType, { includeRaw: true });
    }

    res.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create new file
 */
export async function createFile(
  req: Request<any, any, FileCreateRequest>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { path, content, type } = req.body;

    // Check if file exists
    const exists = await fileSystem.fileExists(path);
    if (exists) {
      throw new GodotFileError(
        'File already exists',
        'FILE_EXISTS',
        409
      );
    }

    // Validate file
    const validation = validator.validateFile(path, content, type);
    if (!validation.valid) {
      throw new GodotFileError(
        `Validation failed: ${validation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        400
      );
    }

    // Write file
    await fileSystem.writeFile(path, content);

    res.status(201).json({
      success: true,
      message: 'File created successfully',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update file content
 */
export async function updateFile(
  req: Request<{ path: string }, any, FileUpdateRequest>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const { content } = req.body;

    // Check if file exists
    const exists = await fileSystem.fileExists(filePath);
    if (!exists) {
      throw new GodotFileError(
        'File not found',
        'FILE_NOT_FOUND',
        404
      );
    }

    // Validate content
    const fileType = getFileType(filePath);
    const validation = validator.validateContent(content, fileType);
    if (!validation.valid) {
      throw new GodotFileError(
        `Validation failed: ${validation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        400
      );
    }

    // Write file
    await fileSystem.writeFile(filePath, content);

    res.json({
      success: true,
      message: 'File updated successfully',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete file
 */
export async function deleteFile(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    await fileSystem.deleteFile(filePath);

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Move/rename file
 */
export async function moveFile(
  req: Request<{ path: string }, any, FileMoveRequest>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const oldPath = req.params.path;
    const { newPath } = req.body;

    // Validate new path
    const pathValidation = validator.validatePath(newPath);
    if (!pathValidation.valid) {
      throw new GodotFileError(
        `Invalid path: ${pathValidation.errors.join(', ')}`,
        'VALIDATION_ERROR',
        400
      );
    }

    // Check if destination exists
    const exists = await fileSystem.fileExists(newPath);
    if (exists) {
      throw new GodotFileError(
        'Destination file already exists',
        'FILE_EXISTS',
        409
      );
    }

    await fileSystem.moveFile(oldPath, newPath);

    res.json({
      success: true,
      message: 'File moved successfully',
    });
  } catch (error) {
    next(error);
  }
}

