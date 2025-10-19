import dotenv from 'dotenv';
import path from 'path';

// Always load backend/.env regardless of current working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env'), override: true });

interface Config {
  port: number;
  nodeEnv: string;
  godotProjectPath: string;
  logLevel: string;
  corsOrigin: string;
  openaiApiKey?: string;
  openaiOrganization?: string;
  openaiProject?: string;
}

const config: Config = {
  // Use port 3001 by default
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  // Resolve to the actual Godot project directory (three levels up from backend/dist or backend/src)
  godotProjectPath: path.resolve(process.env.GODOT_PROJECT_PATH || path.resolve(__dirname, '../../../')),
  logLevel: process.env.LOG_LEVEL || 'info',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiOrganization: process.env.OPENAI_ORG_ID || process.env.OPENAI_ORGANIZATION,
  openaiProject: process.env.OPENAI_PROJECT,
};

export default config;

