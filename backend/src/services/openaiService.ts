import OpenAI from 'openai';
import config from '../config/config';
import logger from '../middleware/logger';
import { GodotFileError } from '../types/godot.types';

/**
 * OpenAI service for AI-powered generation
 */
export class OpenAIService {
  private client: OpenAI;

  constructor() {
    if (!config.openaiApiKey) {
      logger.warn('OpenAI API key not configured. AI features will be disabled.');
    }

    // Validate key format early to provide clearer guidance
    if (config.openaiApiKey) {
      const key = String(config.openaiApiKey).trim();
      const looksPlaceholder = key.includes('{') || key.includes('}') || key.startsWith('{{') || key.endsWith('}}');
      if (looksPlaceholder) {
        throw new GodotFileError(
          'OPENAI_API_KEY appears to be a placeholder (remove curly braces and quotes).',
          'AI_NOT_CONFIGURED',
          503
        );
      }
    }

    this.client = new OpenAI({
      apiKey: config.openaiApiKey || 'dummy-key',
      organization: config.openaiOrganization,
      project: config.openaiProject,
    });
  }

  private getOutputText(resp: any): string {
    // responses.create returns output_text shortcut when available
    if (resp && typeof resp.output_text === 'string') return resp.output_text as string;
    // Fallbacks
    try {
      const txt = resp?.output?.map((o: any) => o?.content?.map((c: any) => c?.text?.value).join('')).join('') || '';
      if (txt) return txt;
    } catch {}
    return String(resp || '');
  }

  // Robust JSON extractor to handle code fences and leading/trailing prose
  private safeParseJSON<T = any>(content: string): T {
    // Fast path
    try {
      return JSON.parse(content) as T;
    } catch (e) {
      void 0; // retry with alternate strategy
    }

    // Remove common code fences
    const cleaned = content.replace(/```[a-zA-Z]*\n?/g, '').replace(/```/g, '').trim();

    // Trim to first {...} window
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const window = cleaned.slice(firstBrace, lastBrace + 1);
      try {
        return JSON.parse(window) as T;
      } catch (e) {
        void 0; // try balanced scan next
      }
    }

    // Attempt balanced-brace scan
    try {
      let depth = 0;
      let inStr: false | '"' | "'" = false;
      let esc = false;
      let start = -1;
      for (let i = 0; i < cleaned.length; i++) {
        const ch = cleaned[i];
        if (inStr) {
          if (!esc && ch === inStr) inStr = false;
          esc = !esc && ch === '\\';
          continue;
        }
        if (ch === '"' || ch === "'") { inStr = ch as any; continue; }
        if (ch === '{') { if (depth === 0) start = i; depth++; }
        else if (ch === '}') { depth--; if (depth === 0 && start !== -1) {
          const candidate = cleaned.slice(start, i + 1);
          return JSON.parse(candidate) as T;
        }}
      }
    } catch (e) {
      void 0; // fall through to final error
    }

    // As a last resort, log a compact preview and throw
    const preview = content.slice(0, 160).replace(/\n/g, ' ');
    throw new Error(`Failed to parse JSON from model output. Preview: ${preview}`);
  }

  /**
   * Generate scene description from prompt
   */
  async generateScene(prompt: string): Promise<{
    nodes: Array<{
      name: string;
      type: string;
      parent?: string;
      properties: Record<string, any>;
    }>;
    description: string;
  }> {
    if (!config.openaiApiKey) {
      throw new GodotFileError(
        'OpenAI API key not configured',
        'AI_NOT_CONFIGURED',
        503
      );
    }

    try {
      const instructions = `You are a Godot game engine expert. Generate scene structures in JSON format that match this schema:
{
  "nodes": [ { "name": string, "type": string, "parent": string|null, "properties": object } ],
  "description": string
}
Return ONLY valid JSON.`;

      const resp = await (this.client.responses as any).create({
        model: 'gpt-4o-mini',
        input: `${instructions}\n\nUser prompt:\n${prompt}`,
        temperature: 0.7,
        max_output_tokens: 2000,
        text: { format: { type: 'json_object' } },
      } as any);

      const text = this.getOutputText(resp);
      const parsed = this.safeParseJSON<any>(text);
      logger.info('Generated scene structure', { nodeCount: parsed.nodes?.length });
      return parsed;
    } catch (error: any) {
      logger.error('Failed to generate scene', { error: error.message });
      throw new GodotFileError(
        `AI generation failed: ${error.message}`,
        'AI_GENERATION_ERROR',
        500
      );
    }
  }

  /**
   * Generate GDScript from description
   */
  async generateScript(
    description: string,
    extendsClass: string = 'Node'
  ): Promise<{ code: string; explanation: string }> {
    if (!config.openaiApiKey) {
      throw new GodotFileError(
        'OpenAI API key not configured',
        'AI_NOT_CONFIGURED',
        503
      );
    }

    try {
      const instructions = `You are a GDScript expert for Godot 4.x. Generate clean, working GDScript code.
Return ONLY valid JSON with fields {"code": string, "explanation": string}. The code must be a complete .gd file.`;

      const user = `Extends: ${extendsClass}\nDescription: ${description}`;

      const resp = await (this.client.responses as any).create({
        model: 'gpt-4o-mini',
        input: `${instructions}\n\n${user}`,
        temperature: 0.7,
        max_output_tokens: 2000,
        text: { format: { type: 'json_object' } },
      } as any);

      const text = this.getOutputText(resp);
      const parsed = this.safeParseJSON<{ code: string; explanation: string }>(text);
      logger.info('Generated script', { lines: parsed.code.split('\n').length });
      return parsed;
    } catch (error: any) {
      logger.error('Failed to generate script', { error: error.message });
      throw new GodotFileError(
        `AI generation failed: ${error.message}`,
        'AI_GENERATION_ERROR',
        500
      );
    }
  }

  /**
   * Refine existing code based on feedback
   */
  async refineCode(
    code: string,
    feedback: string
  ): Promise<{ code: string; changes: string }> {
    if (!config.openaiApiKey) {
      throw new GodotFileError(
        'OpenAI API key not configured',
        'AI_NOT_CONFIGURED',
        503
      );
    }

    try {
      const instructions = `You are a GDScript expert. Refine the given code based on feedback. Return ONLY valid JSON with fields {"code": string, "changes": string}.`;
      const user = `Code:\n\`\`\`gdscript\n${code}\n\`\`\`\n\nFeedback: ${feedback}`;

      const resp = await (this.client.responses as any).create({
        model: 'gpt-4o-mini',
        input: `${instructions}\n\n${user}`,
        temperature: 0.7,
        max_output_tokens: 2000,
        text: { format: { type: 'json_object' } },
      } as any);

      const text = this.getOutputText(resp);
      return this.safeParseJSON<{ code: string; changes: string }>(text);
    } catch (error: any) {
      logger.error('Failed to refine code', { error: error.message });
      throw new GodotFileError(
        `AI refinement failed: ${error.message}`,
        'AI_GENERATION_ERROR',
        500
      );
    }
  }
}

export default new OpenAIService();

