import { Request, Response, NextFunction } from 'express';
import openaiService from '../services/openaiService';
import { FileSystemService } from '../services/fileSystemService';
import { SceneParser } from '../parsers/sceneParser';
import { ApiResponse } from '../types/godot.types';

const fileSystem = new FileSystemService();
const sceneParser = new SceneParser();

/**
 * Generate scene with AI
 */
export async function generateScene(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { prompt, savePath } = req.body;

    if (!prompt) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Prompt is required',
      });
      return;
    }

    // Generate scene structure with AI
    const aiResponse = await openaiService.generateScene(prompt);

    // Convert to Godot scene format
    const sceneData = {
      format: 3,
      uid: `uid://generated_${Date.now()}`,
      nodes: aiResponse.nodes.map(node => ({
        name: node.name,
        type: node.type,
        parent: node.parent || undefined,
        properties: node.properties || {},
      })),
      subResources: [],
      externalResources: [],
    };

    // Serialize to .tscn format
    const sceneContent = sceneParser.serialize(sceneData);

    // Save if path provided
    if (savePath) {
      await fileSystem.writeFile(savePath, sceneContent);
      res.json({
        success: true,
        data: {
          sceneData,
          content: sceneContent,
          description: aiResponse.description,
          path: savePath,
        },
        message: 'Scene generated and saved successfully',
      });
    } else {
      res.json({
        success: true,
        data: {
          sceneData,
          content: sceneContent,
          description: aiResponse.description,
        },
        message: 'Scene generated successfully',
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Generate script with AI
 */
export async function generateScript(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { description, extendsClass, savePath } = req.body;

    if (!description) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Description is required',
      });
      return;
    }

    // Generate script with AI
    const aiResponse = await openaiService.generateScript(
      description,
      extendsClass || 'Node'
    );

    // Save if path provided
    if (savePath) {
      await fileSystem.writeFile(savePath, aiResponse.code);
      res.json({
        success: true,
        data: {
          code: aiResponse.code,
          explanation: aiResponse.explanation,
          path: savePath,
        },
        message: 'Script generated and saved successfully',
      });
    } else {
      res.json({
        success: true,
        data: {
          code: aiResponse.code,
          explanation: aiResponse.explanation,
        },
        message: 'Script generated successfully',
      });
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Refine code with AI
 */
export async function refineCode(
  req: Request,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> {
  try {
    const { code, feedback, savePath } = req.body;

    if (!code || !feedback) {
      res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Code and feedback are required',
      });
      return;
    }

    // Refine code with AI
    const aiResponse = await openaiService.refineCode(code, feedback);

    // Save if path provided
    if (savePath) {
      await fileSystem.writeFile(savePath, aiResponse.code);
      res.json({
        success: true,
        data: {
          code: aiResponse.code,
          changes: aiResponse.changes,
          path: savePath,
        },
        message: 'Code refined and saved successfully',
      });
    } else {
      res.json({
        success: true,
        data: {
          code: aiResponse.code,
          changes: aiResponse.changes,
        },
        message: 'Code refined successfully',
      });
    }
  } catch (error) {
    next(error);
  }
}

