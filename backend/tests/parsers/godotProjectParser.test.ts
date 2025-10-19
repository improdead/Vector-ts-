import { GodotProjectParser } from '../../src/parsers/godotProjectParser';

describe('GodotProjectParser', () => {
  let parser: GodotProjectParser;

  beforeEach(() => {
    parser = new GodotProjectParser();
  });

  describe('parse', () => {
    it('should parse a valid project file', () => {
      const content = `config_version=5

[application]

config/name="Test Project"
config/icon="res://icon.png"

[rendering]

renderer/rendering_method="forward_plus"
`;

      const result = parser.parse(content);

      expect(result.configVersion).toBe(5);
      expect(result.application).toBeDefined();
      expect(result.application?.['config/name']).toBe('Test Project');
      expect(result.rendering).toBeDefined();
    });

    it('should handle missing config_version', () => {
      const content = `[application]

config/name="Test"
`;

      const result = parser.parse(content);

      expect(result.configVersion).toBe(5); // Default value
      expect(result.application).toBeDefined();
    });
  });

  describe('validate', () => {
    it('should validate correct project content', () => {
      const content = 'config_version=5\n\n[application]\n\nconfig/name="Test"';
      expect(parser.validate(content)).toBe(true);
    });

    it('should reject content without config_version', () => {
      const content = '[application]\n\nconfig/name="Test"';
      expect(parser.validate(content)).toBe(false);
    });
  });

  describe('serialize', () => {
    it('should serialize project config back to string', () => {
      const config = {
        configVersion: 5,
        application: {
          'config/name': 'Test Project',
        },
      };

      const result = parser.serialize(config);

      expect(result).toContain('config_version=5');
      expect(result).toContain('[application]');
      expect(result).toContain('config/name');
    });
  });
});

