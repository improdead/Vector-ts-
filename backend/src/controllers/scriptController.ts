import { Request, Response, NextFunction } from 'express';
import { FileSystemService } from '../services/fileSystemService';
import { ApiResponse, GodotScript } from '../types/godot.types';

const fileSystem = new FileSystemService();

/**
 * List all scripts
 */
export async function listScripts(
  _req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const allFiles = await fileSystem.listFiles();
    const scripts = allFiles.filter(f => f.type === 'script');

    res.json({
      success: true,
      data: scripts,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get script content
 */
export async function getScript(
  req: Request,
  res: Response<ApiResponse<GodotScript>>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const content = await fileSystem.readFile(filePath);
    
    // Determine language from extension
    const ext = filePath.split('.').pop()?.toLowerCase();
    let language: 'gdscript' | 'csharp' | 'visual' = 'gdscript';
    if (ext === 'cs') language = 'csharp';
    else if (ext === 'vs') language = 'visual';

    // Extract class name and extends if GDScript
    let className: string | undefined;
    let extendsClass: string | undefined;

    if (language === 'gdscript') {
      const classNameMatch = content.match(/class_name\s+(\w+)/);
      if (classNameMatch) className = classNameMatch[1];

      const extendsMatch = content.match(/extends\s+(\w+)/);
      if (extendsMatch) extendsClass = extendsMatch[1];
    }

    const script: GodotScript = {
      path: filePath,
      content,
      language,
      className,
      extends: extendsClass,
    };

    res.json({
      success: true,
      data: script,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update script content
 */
export async function updateScript(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const filePath = req.params.path;
    const { content } = req.body;

    await fileSystem.writeFile(filePath, content);

    res.json({
      success: true,
      message: 'Script updated successfully',
    });
  } catch (error) {
    next(error);
  }
}

