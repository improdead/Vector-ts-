// Godot File Types
export type GodotFileType = 'scene' | 'script' | 'resource' | 'project' | 'other';

export interface GodotFile {
  path: string;
  name: string;
  type: GodotFileType;
  extension: string;
  size: number;
  lastModified: Date;
}

// Godot Project Configuration
export interface GodotProjectConfig {
  configVersion: number;
  application?: {
    name?: string;
    icon?: string;
    mainScene?: string;
  };
  [section: string]: any;
}

// Scene File Structure
export interface GodotScene {
  format: number;
  loadSteps?: number;
  uid?: string;
  nodes: GodotNode[];
  subResources: GodotSubResource[];
  externalResources: GodotExternalResource[];
  raw?: string;
}

export interface GodotNode {
  name: string;
  type: string;
  parent?: string;
  properties: Record<string, any>;
}

export interface GodotSubResource {
  type: string;
  id: string;
  properties: Record<string, any>;
}

export interface GodotExternalResource {
  type: string;
  id: string;
  path: string;
  uid?: string;
}

// Resource File Structure
export interface GodotResource {
  format: number;
  type: string;
  uid?: string;
  properties: Record<string, any>;
  raw?: string;
}

// Script File
export interface GodotScript {
  path: string;
  content: string;
  language: 'gdscript' | 'csharp' | 'visual';
  className?: string;
  extends?: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface FileListResponse {
  files: GodotFile[];
  totalCount: number;
}

export interface ProjectInfo {
  name: string;
  path: string;
  configVersion: number;
  scenes: string[];
  scripts: string[];
  resources: string[];
}

// File Operation Types
export interface FileCreateRequest {
  path: string;
  content: string;
  type: GodotFileType;
}

export interface FileUpdateRequest {
  content: string;
}

export interface FileMoveRequest {
  newPath: string;
}

// Parser Options
export interface ParseOptions {
  includeRaw?: boolean;
  validate?: boolean;
}

// Error Types
export class GodotFileError extends Error {
  constructor(message: string, public code: string, public statusCode: number = 500) {
    super(message);
    this.name = 'GodotFileError';
  }
}

