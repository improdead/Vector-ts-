import { Router } from 'express';
import * as fileController from '../controllers/fileController';
import * as sceneController from '../controllers/sceneController';
import * as scriptController from '../controllers/scriptController';
import * as resourceController from '../controllers/resourceController';
import * as settingsController from '../controllers/settingsController';
import * as aiController from '../controllers/aiController';
import * as composerController from '../controllers/composerController';
import * as projectQueryController from '../controllers/projectQueryController';
import { validateRequest, schemas } from '../middleware/validator';

const router = Router();

// Health check
router.get('/health', (_req, res) => {
	res.json({ success: true, message: 'Server is running' });
});

// Project routes
router.get('/project', settingsController.getProjectInfo);
router.get('/project/validate', settingsController.validateProject);
router.post('/project/query', projectQueryController.queryProject);

// Settings routes
router.get('/settings', settingsController.getSettings);
router.put('/settings', settingsController.updateSettings);

// File routes
router.get('/files', fileController.listFiles);
router.get('/files/:path(*)', fileController.getFile);
router.post('/files', validateRequest({ body: schemas.fileCreate }), fileController.createFile);
router.put('/files/:path(*)', validateRequest({ body: schemas.fileUpdate }), fileController.updateFile);
router.delete('/files/:path(*)', fileController.deleteFile);
router.post('/files/:path(*)/move', validateRequest({ body: schemas.fileMove }), fileController.moveFile);

// Scene routes
router.get('/scenes', sceneController.listScenes);
router.get('/scenes/:path(*)', sceneController.getScene);
router.put('/scenes/:path(*)', sceneController.updateScene);

// Script routes
router.get('/scripts', scriptController.listScripts);
router.get('/scripts/:path(*)', scriptController.getScript);
router.put('/scripts/:path(*)', validateRequest({ body: schemas.fileUpdate }), scriptController.updateScript);

// Resource routes
router.get('/resources', resourceController.listResources);
router.get('/resources/:path(*)', resourceController.getResource);
router.put('/resources/:path(*)', resourceController.updateResource);

// AI routes
router.post('/ai/generate-scene', aiController.generateScene);
router.post('/ai/generate-script', aiController.generateScript);
router.post('/ai/refine-code', aiController.refineCode);
router.post('/ai/compose', composerController.compose); // New Composer mode endpoint

export default router;
