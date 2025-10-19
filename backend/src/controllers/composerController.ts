import { Request, Response, NextFunction } from 'express';
import openaiService from '../services/openaiService';
import { FileSystemService } from '../services/fileSystemService';
import { SceneParser } from '../parsers/sceneParser';
import logger from '../middleware/logger';

const fileSystem = new FileSystemService();
const sceneParser = new SceneParser();

/**
 * Composer mode: AI decides what scenes and scripts to create based on user prompt
 */
export async function compose(req: Request, res: Response, next: NextFunction) {
	try {
		const { prompt } = req.body;

		if (!prompt) {
			res.status(400).json({
				success: false,
				error: 'VALIDATION_ERROR',
				message: 'Prompt is required',
			});
			return;
		}

		logger.info('Composer request:', { prompt });

		// First, ask AI what to create
		const planningPrompt = `You are a Godot game engine expert. Based on this user request, decide what scenes and scripts need to be created.

User request: ${prompt}

Respond with ONLY valid JSON in this format:
{
  "plan": "Brief explanation of what you'll create",
  "scenes": [
    {
      "name": "scene_name.tscn",
      "description": "What this scene contains"
    }
  ],
  "scripts": [
    {
      "name": "script_name.gd",
      "description": "What this script does",
      "extendsClass": "Node"
    }
  ]
}`;

		// Get the plan from AI
		const planResponse: any = await openaiService.generateScene(planningPrompt);
		
		const files_created: any[] = [];
		const errors: any[] = [];

		// Execute the plan: Create scenes
		if (planResponse.nodes && !planResponse.scenes) {
			// Old format, treat as single scene
			try {
				const sceneData = {
					format: 3,
					uid: `uid://generated_${Date.now()}`,
					nodes: planResponse.nodes.map((node: any) => ({
						name: node.name,
						type: node.type,
						parent: node.parent || undefined,
						properties: node.properties || {},
					})),
					subResources: [],
					externalResources: [],
				};

				const sceneContent = sceneParser.serialize(sceneData);
				const scenePath = `res://generated_scene_${Date.now()}.tscn`;
				
				await fileSystem.writeFile(scenePath, sceneContent);
				files_created.push({
					type: 'scene',
					path: scenePath,
					description: planResponse.description || 'Generated scene',
				});
			} catch (error: any) {
				errors.push({
					type: 'scene',
					error: error.message,
				});
			}
		} else if (planResponse.scenes) {
			// New format with planning
			for (const scene of planResponse.scenes) {
				try {
					const scenePrompt = `Create a Godot scene for: ${scene.description}`;
					const sceneResponse = await openaiService.generateScene(scenePrompt);
					
					const sceneData = {
						format: 3,
						uid: `uid://generated_${Date.now()}`,
						nodes: sceneResponse.nodes.map((node: any) => ({
							name: node.name,
							type: node.type,
							parent: node.parent || undefined,
							properties: node.properties || {},
						})),
						subResources: [],
						externalResources: [],
					};

					const sceneContent = sceneParser.serialize(sceneData);
					const scenePath = `res://scenes/${scene.name}`;
					
					await fileSystem.writeFile(scenePath, sceneContent);
					files_created.push({
						type: 'scene',
						path: scenePath,
						description: scene.description,
					});
				} catch (error: any) {
					errors.push({
						type: 'scene',
						name: scene.name,
						error: error.message,
					});
				}
			}

			// Create scripts
			if (planResponse.scripts) {
				for (const script of planResponse.scripts) {
					try {
						const scriptPrompt = script.description;
						const scriptResponse = await openaiService.generateScript(
							scriptPrompt,
							script.extendsClass || 'Node'
						);
						
						const scriptPath = `res://scripts/${script.name}`;
						await fileSystem.writeFile(scriptPath, scriptResponse.code);
						
						files_created.push({
							type: 'script',
							path: scriptPath,
							description: script.description,
							explanation: scriptResponse.explanation,
						});
					} catch (error: any) {
						errors.push({
							type: 'script',
							name: script.name,
							error: error.message,
						});
					}
				}
			}
		}

		res.json({
			success: true,
			data: {
				message: planResponse.plan || `Created ${files_created.length} file(s) for: ${prompt}`,
				plan: planResponse.plan,
				files_created,
				errors: errors.length > 0 ? errors : undefined,
			},
		});
	} catch (error) {
		next(error);
	}
}

