import { Request, Response, NextFunction } from 'express';
import { FileSystemService } from '../services/fileSystemService';
import { ParserService } from '../services/parserService';
import { ApiResponse, GodotResource } from '../types/godot.types';

const fileSystem = new FileSystemService();
const parser = new ParserService();

/**
 * List all resources
 */
export async function listResources(
  _req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const allFiles = await fileSystem.listFiles();
    const resources = allFiles.filter(f => f.type === 'resource');

    res.json({
      success: true,
      data: resources,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get resource details
 */
export async function getResource(
  req: Request,
  res: Response<ApiResponse<GodotResource>>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const content = await fileSystem.readFile(filePath);
    const resource = parser.parse<GodotResource>(content, 'resource', {
      includeRaw: true,
    });

    res.json({
      success: true,
      data: resource as GodotResource,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update resource
 */
export async function updateResource(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const resourceData = req.body;

    // Serialize resource data
    const content = parser.serialize(resourceData, 'resource');

    // Write file
    await fileSystem.writeFile(filePath, content);

    res.json({
      success: true,
      message: 'Resource updated successfully',
    });
  } catch (error) {
    next(error);
  }
}

