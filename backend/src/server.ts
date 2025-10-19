import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config/config';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import logger from './middleware/logger';

/**
 * Create and configure Express application
 */
function createApp(): Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  
  // CORS configuration
  app.use(
    cors({
      origin: config.corsOrigin,
      credentials: true,
    })
  );

  // Body parser
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`, {
      query: req.query,
      ip: req.ip,
    });
    next();
  });

  // API routes
  app.use('/api', routes);

  // Root endpoint
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      message: 'Godot File Manager API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        project: '/api/project',
        files: '/api/files',
        scenes: '/api/scenes',
        scripts: '/api/scripts',
        resources: '/api/resources',
        settings: '/api/settings',
      },
    });
  });

  // Error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

/**
 * Start the server
 */
function startServer(): void {
  const app = createApp();

  app.listen(config.port, '127.0.0.1', () => {
    logger.info(`Server started on port ${config.port}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    logger.info(`Godot project path: ${config.godotProjectPath}`);
    logger.info(`OpenAI org: ${Boolean(process.env.OPENAI_ORG_ID || process.env.OPENAI_ORGANIZATION)}, project: ${Boolean(process.env.OPENAI_PROJECT)}`);
    logger.info(`API available at http://localhost:${config.port}/api`);
  });
}

// Start server if running directly
if (require.main === module) {
  startServer();
}

export { createApp, startServer };

