import { Request, Response, NextFunction } from 'express';
import { FileSystemService } from '../services/fileSystemService';
import { ParserService } from '../services/parserService';
import { ApiResponse, GodotScene } from '../types/godot.types';

const fileSystem = new FileSystemService();
const parser = new ParserService();

/**
 * List all scenes
 */
export async function listScenes(
  _req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const allFiles = await fileSystem.listFiles();
    const scenes = allFiles.filter(f => f.type === 'scene');

    res.json({
      success: true,
      data: scenes,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get scene details
 */
export async function getScene(
  req: Request,
  res: Response<ApiResponse<GodotScene>>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const content = await fileSystem.readFile(filePath);
    const scene = parser.parse<GodotScene>(content, 'scene', {
      includeRaw: true,
    });

    res.json({
      success: true,
      data: scene as GodotScene,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update scene
 */
export async function updateScene(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const sceneData = req.body;

    // Serialize scene data
    const content = parser.serialize(sceneData, 'scene');

    // Write file
    await fileSystem.writeFile(filePath, content);

    res.json({
      success: true,
      message: 'Scene updated successfully',
    });
  } catch (error) {
    next(error);
  }
}

