# Quick Reference Card

## 🚀 Quick Start

```bash
# 1. Start Backend
cd backend && npm run dev

# 2. Set OpenAI Key (in backend/.env)
OPENAI_API_KEY=sk-your-key-here

# 3. In Godot: Project → Project Settings → Plugins
# Enable "Backend Integration"

# 4. Use: Project → Tools → Generate Scene/Script with AI
```

---

## 🔗 API Endpoints

### AI Generation
```
POST /api/ai/generate-scene   - Generate scene with AI
POST /api/ai/generate-script  - Generate script with AI
POST /api/ai/refine-code       - Refine code with feedback
```

### File Operations
```
GET    /api/files             - List files
GET    /api/files/:path       - Read file
POST   /api/files             - Create file
PUT    /api/files/:path       - Update file
DELETE /api/files/:path       - Delete file
POST   /api/files/:path/move  - Move file
```

### Project
```
GET /api/project          - Project info
GET /api/project/validate - Validate
GET /api/settings         - Settings
PUT /api/settings         - Update settings
```

---

## 💻 GDScript API

```gdscript
# Get API
var api = get_node("/root/BackendAPI")

# Generate scene
var scene = await api.generate_scene("A forest scene", "res://scenes/forest.tscn")

# Generate script
var script = await api.generate_script("Player movement", "CharacterBody2D", "res://scripts/player.gd")

# File operations
await api.create_file("test.gd", "extends Node", "script")
await api.get_file("test.gd")
await api.update_file("test.gd", "# Updated")
await api.delete_file("test.gd")
```

---

## 📋 Example Prompts

### Scenes
- "A 2D platformer level with 10 platforms and spikes"
- "A menu with title, 3 buttons (Play, Options, Quit)"
- "A player character with sprite, collision, and animation player"

### Scripts
- "Player controller: WASD movement at 300 speed, Space to jump"
- "Enemy AI that patrols between waypoints and chases player"
- "Health system with damage, heal, and death functions"

---

## 🔧 Troubleshooting

```bash
# Backend not responding?
curl http://localhost:3000/api/health

# Restart backend
cd backend && npm run dev

# Check Godot console
# Look for: [BackendAPI] Connected successfully!
```

---

## 📁 File Locations

```
backend/src/services/openaiService.ts   - AI logic
backend/src/controllers/aiController.ts - AI endpoints
addons/backend_api/backend_api_client.gd - API client
addons/backend_integration/plugin.gd     - Editor plugin
```

---

## ⚡ Hotkeys

In Godot Editor:
- **Project → Tools → Generate Scene with AI**
- **Project → Tools → Generate Script with AI**

---

## 🎯 Response Format

```json
{
  "success": true,
  "data": {
    "code": "extends Node\\n...",
    "explanation": "..."
  },
  "message": "Success"
}
```

---

## 🐛 Common Errors

| Error | Solution |
|-------|----------|
| Backend not responding | `cd backend && npm run dev` |
| OpenAI API error | Add OPENAI_API_KEY to backend/.env |
| Plugin not loading | Restart Godot, check console |
| Files not appearing | FileSystem → Reimport or Reload Project |

---

## 📊 Status Check

```bash
# Backend health
curl http://localhost:3000/api/health

# Test AI generation
curl -X POST http://localhost:3000/api/ai/generate-script \
  -H "Content-Type: application/json" \
  -d '{"description": "Test", "extendsClass": "Node"}'
```

---

**For full documentation, see `USAGE_GUIDE.md`**

