import { BaseParser } from './baseParser';
import {
  GodotScene,
  GodotNode,
  GodotSubResource,
  GodotExternalResource,
  ParseOptions,
} from '../types/godot.types';

/**
 * Parser for .tscn scene files
 */
export class SceneParser extends BaseParser<GodotScene> {
  parse(content: string, options?: ParseOptions): GodotScene {
    const metadata = this.extractMetadata(content);
    
    const scene: GodotScene = {
      format: metadata.format || 3,
      loadSteps: metadata.loadSteps,
      uid: metadata.uid,
      nodes: this.parseNodes(content),
      subResources: this.parseSubResources(content),
      externalResources: this.parseExternalResources(content),
    };

    if (options?.includeRaw) {
      scene.raw = content;
    }

    return scene;
  }

  serialize(data: GodotScene): string {
    let result = '[gd_scene';
    
    if (data.loadSteps) {
      result += ` load_steps=${data.loadSteps}`;
    }
    
    result += ` format=${data.format}`;
    
    if (data.uid) {
      result += ` uid="${data.uid}"`;
    }
    
    result += ']\n\n';

    // External resources
    for (const extRes of data.externalResources) {
      result += `[ext_resource type="${extRes.type}" `;
      if (extRes.uid) {
        result += `uid="${extRes.uid}" `;
      }
      result += `path="${extRes.path}" id="${extRes.id}"]\n`;
    }

    if (data.externalResources.length > 0) {
      result += '\n';
    }

    // Sub resources
    for (const subRes of data.subResources) {
      result += `[sub_resource type="${subRes.type}" id="${subRes.id}"]\n`;
      for (const [key, value] of Object.entries(subRes.properties)) {
        result += `${key} = ${this.serializeValue(value)}\n`;
      }
      result += '\n';
    }

    // Nodes
    for (const node of data.nodes) {
      result += `[node name="${node.name}" type="${node.type}"`;
      if (node.parent) {
        result += ` parent="${node.parent}"`;
      }
      result += ']\n';
      
      for (const [key, value] of Object.entries(node.properties)) {
        result += `${key} = ${this.serializeValue(value)}\n`;
      }
      result += '\n';
    }

    return result.trim();
  }

  validate(content: string): boolean {
    try {
      // Check if it starts with [gd_scene
      if (!content.includes('[gd_scene')) {
        return false;
      }
      
      // Try to parse
      this.parse(content);
      return true;
    } catch {
      return false;
    }
  }

  private parseNodes(content: string): GodotNode[] {
    const nodes: GodotNode[] = [];
    const nodeRegex = /\[node name="([^"]+)" type="([^"]+)"(?:[^\]]*parent="([^"]+)")?\]/g;
    let match;

    while ((match = nodeRegex.exec(content)) !== null) {
      const [fullMatch, name, type, parent] = match;
      const startIndex = match.index + fullMatch.length;
      
      // Find the end of this node's properties (next [ or end of file)
      const nextBracket = content.indexOf('[', startIndex);
      const propertiesText = content.slice(
        startIndex,
        nextBracket > 0 ? nextBracket : content.length
      ).trim();

      nodes.push({
        name,
        type,
        parent: parent || undefined,
        properties: this.parseNodeProperties(propertiesText),
      });
    }

    return nodes;
  }

  private parseSubResources(content: string): GodotSubResource[] {
    const resources: GodotSubResource[] = [];
    const resourceRegex = /\[sub_resource type="([^"]+)" id="([^"]+)"\]/g;
    let match;

    while ((match = resourceRegex.exec(content)) !== null) {
      const [fullMatch, type, id] = match;
      const startIndex = match.index + fullMatch.length;
      
      const nextBracket = content.indexOf('[', startIndex);
      const propertiesText = content.slice(
        startIndex,
        nextBracket > 0 ? nextBracket : content.length
      ).trim();

      resources.push({
        type,
        id,
        properties: this.parseNodeProperties(propertiesText),
      });
    }

    return resources;
  }

  private parseExternalResources(content: string): GodotExternalResource[] {
    const resources: GodotExternalResource[] = [];
    const resourceRegex = /\[ext_resource type="([^"]+)"(?:[^\]]*uid="([^"]+)")?\s+path="([^"]+)"\s+id="([^"]+)"\]/g;
    let match;

    while ((match = resourceRegex.exec(content)) !== null) {
      const [, type, uid, path, id] = match;
      resources.push({
        type,
        id,
        path,
        uid: uid || undefined,
      });
    }

    return resources;
  }

  private parseNodeProperties(propertiesText: string): Record<string, any> {
    const properties: Record<string, any> = {};
    const lines = propertiesText.split('\n');

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;

      const equalIndex = trimmedLine.indexOf('=');
      if (equalIndex > 0) {
        const key = trimmedLine.slice(0, equalIndex).trim();
        const value = trimmedLine.slice(equalIndex + 1).trim();
        properties[key] = this.parseValue(value);
      }
    }

    return properties;
  }

  private serializeValue(value: any): string {
    if (typeof value === 'string') {
      return `"${value}"`;
    }
    if (typeof value === 'boolean' || typeof value === 'number') {
      return String(value);
    }
    if (typeof value === 'object') {
      return JSON.stringify(value);
    }
    return String(value);
  }
}

