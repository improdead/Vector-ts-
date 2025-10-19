import { SceneParser } from '../../src/parsers/sceneParser';

describe('SceneParser', () => {
  let parser: SceneParser;

  beforeEach(() => {
    parser = new SceneParser();
  });

  describe('parse', () => {
    it('should parse a valid scene file', () => {
      const content = `[gd_scene load_steps=2 format=3 uid="uid://test123"]

[sub_resource type="Animation" id="Animation_1"]
resource_name = "bounce"

[node name="Root" type="Node"]

[node name="Child" type="Node2D" parent="Root"]
position = Vector2(100, 100)
`;

      const result = parser.parse(content);

      expect(result.format).toBe(3);
      expect(result.uid).toBe('uid://test123');
      expect(result.loadSteps).toBe(2);
      expect(result.nodes.length).toBe(2);
      expect(result.subResources.length).toBe(1);
    });

    it('should extract node information correctly', () => {
      const content = `[gd_scene format=3]

[node name="Player" type="CharacterBody2D"]
position = Vector2(50, 50)
`;

      const result = parser.parse(content);

      expect(result.nodes[0].name).toBe('Player');
      expect(result.nodes[0].type).toBe('CharacterBody2D');
      expect(result.nodes[0].properties.position).toBeDefined();
    });
  });

  describe('validate', () => {
    it('should validate correct scene content', () => {
      const content = '[gd_scene format=3]\n\n[node name="Root" type="Node"]';
      expect(parser.validate(content)).toBe(true);
    });

    it('should reject invalid scene content', () => {
      const content = 'This is not a scene file';
      expect(parser.validate(content)).toBe(false);
    });
  });

  describe('serialize', () => {
    it('should serialize scene data back to string', () => {
      const sceneData = {
        format: 3,
        uid: 'uid://test',
        nodes: [
          {
            name: 'Root',
            type: 'Node',
            properties: {},
          },
        ],
        subResources: [],
        externalResources: [],
      };

      const result = parser.serialize(sceneData);

      expect(result).toContain('[gd_scene');
      expect(result).toContain('format=3');
      expect(result).toContain('uid="uid://test"');
      expect(result).toContain('[node name="Root" type="Node"]');
    });
  });
});

