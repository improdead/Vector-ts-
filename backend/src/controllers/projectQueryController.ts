import { Request, Response, NextFunction } from 'express';
import openaiService from '../services/openaiService';
import { ProjectService } from '../services/projectService';
import config from '../config/config';
import logger from '../middleware/logger';

const projectService = new ProjectService(config.godotProjectPath);

/**
 * Ask mode: Query project information using AI
 */
export async function queryProject(req: Request, res: Response, next: NextFunction) {
	try {
		const { query } = req.body;

		if (!query) {
			res.status(400).json({
				success: false,
				error: 'VALIDATION_ERROR',
				message: 'Query is required',
			});
			return;
		}

		logger.info('Project query request:', { query });

		// Get project information
		const projectInfo = await projectService.getProjectInfo();

		// Build context for AI
		const context = `
You are an AI assistant helping a game developer understand their Godot project.

Project Information:
- Name: ${projectInfo.name}
- Total Scenes: ${projectInfo.scenes.length}
- Total Scripts: ${projectInfo.scripts.length}
- Total Resources: ${projectInfo.resources.length}

Scenes:
${projectInfo.scenes.slice(0, 20).map(s => `  - ${s}`).join('\n')}
${projectInfo.scenes.length > 20 ? `  ... and ${projectInfo.scenes.length - 20} more` : ''}

Scripts:
${projectInfo.scripts.slice(0, 20).map(s => `  - ${s}`).join('\n')}
${projectInfo.scripts.length > 20 ? `  ... and ${projectInfo.scripts.length - 20} more` : ''}

Resources:
${projectInfo.resources.slice(0, 20).map(r => `  - ${r}`).join('\n')}
${projectInfo.resources.length > 20 ? `  ... and ${projectInfo.resources.length - 20} more` : ''}

User Query: ${query}

Please provide a helpful, concise answer to the user's query about their project.
If they're asking about specific files, try to identify them from the lists above.
If you need more information to answer, ask the user for clarification.
`;

		// Get AI response
		const aiResponse = await openaiService.generateScript(context, 'Node');
		
		// Extract just the response text (the AI will put it in the "code" field)
		let responseText = aiResponse.code;
		
		// If it looks like code, use the explanation instead
		if (responseText.includes('extends') || responseText.includes('func ')) {
			responseText = aiResponse.explanation || 'I understand your query. Could you please provide more details?';
		}

		res.json({
			success: true,
			data: {
				message: responseText,
				response: responseText,
				projectInfo: {
					name: projectInfo.name,
					sceneCount: projectInfo.scenes.length,
					scriptCount: projectInfo.scripts.length,
					resourceCount: projectInfo.resources.length,
				},
			},
		});
	} catch (error) {
		next(error);
	}
}

