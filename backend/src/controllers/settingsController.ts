import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/projectService';
import { ApiResponse, GodotProjectConfig, ProjectInfo } from '../types/godot.types';

const projectService = new ProjectService();

/**
 * Get project info
 */
export async function getProjectInfo(
  _req: Request,
  res: Response<ApiResponse<ProjectInfo>>,
  next: NextFunction
): Promise<void> {
  try {
    const info = await projectService.getProjectInfo();

    res.json({
      success: true,
      data: info,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get project settings
 */
export async function getSettings(
  _req: Request,
  res: Response<ApiResponse<GodotProjectConfig>>,
  next: NextFunction
): Promise<void> {
  try {
    const info = await projectService.getProjectInfo();
    
    // Read and parse project.godot
    const { FileSystemService } = await import('../services/fileSystemService');
    const { ParserService } = await import('../services/parserService');
    
    const fileSystem = new FileSystemService();
    const parser = new ParserService();
    
    const content = await fileSystem.readFile(info.path);
    const config = parser.parse<GodotProjectConfig>(content, 'project');

    res.json({
      success: true,
      data: config as GodotProjectConfig,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update project settings
 */
export async function updateSettings(
  req: Request,
  res: Response<ApiResponse<GodotProjectConfig>>,
  next: NextFunction
): Promise<void> {
  try {
    const updates = req.body;
    const updatedConfig = await projectService.updateProjectSettings(updates);

    res.json({
      success: true,
      data: updatedConfig,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Validate project
 */
export async function validateProject(
  _req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const validation = await projectService.validateProject();

    res.json({
      success: validation.valid,
      data: validation,
      message: validation.valid
        ? 'Project is valid'
        : `Project validation failed: ${validation.errors.join(', ')}`,
    });
  } catch (error) {
    next(error);
  }
}

