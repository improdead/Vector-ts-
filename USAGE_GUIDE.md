# Godot-Backend Integration - Usage Guide

## 🎉 Setup Complete!

The complete integration is now implemented. Here's how to use it.

---

## ✅ What Was Built

### Backend (TypeScript)
- ✅ OpenAI Service for AI generation
- ✅ AI Controller with 3 endpoints:
  - `POST /api/ai/generate-scene` - Generate scenes with AI
  - `POST /api/ai/generate-script` - Generate scripts with AI
  - `POST /api/ai/refine-code` - Refine code with feedback
- ✅ All file operation endpoints working

### Frontend (Godot GDScript)
- ✅ `BackendAPI` client (autoload singleton)
- ✅ Scene generation dialog UI
- ✅ Script generation dialog UI
- ✅ Editor plugin with menu integration

---

## 🔧 Setup Instructions

### Step 1: Configure OpenAI API Key

Create or update `backend/.env` file:
```bash
cd backend
cat > .env << 'EOF'
PORT=3000
NODE_ENV=development
GODOT_PROJECT_PATH=../
LOG_LEVEL=info
CORS_ORIGIN=*

# OpenAI API Key - GET FROM: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-your-actual-key-here
EOF
```

**⚠️ Important**: Replace `sk-your-actual-key-here` with your real OpenAI API key.

### Step 2: Install Dependencies & Restart Backend

```bash
cd backend
npm install  # Already done, but ensures openai package is installed
npm run dev  # Restart with new OpenAI integration
```

You should see:
```
Server started on port 3000
Godot project path: /Users/dekai/Downloads/godot-4.5
API available at http://localhost:3000/api
```

### Step 3: Enable Plugin in Godot

1. Open Godot 4.5
2. Open your project
3. Go to: **Project → Project Settings → Plugins**
4. Find **"Backend Integration"** in the list
5. Check the **Enable** checkbox
6. You should see in the console:
   ```
   [BackendIntegration] Plugin loaded
   [BackendAPI] Connecting to: http://localhost:3000/api
   [BackendAPI] Connected successfully!
   [BackendIntegration] ✓ Connected to backend successfully!
   [BackendIntegration] Ready to generate scenes and scripts with AI
   ```

---

## 🎮 How to Use

### Generate a Scene with AI

1. In Godot editor, click: **Project → Tools → Generate Scene with AI**
2. Enter a prompt, e.g.:
   ```
   A forest scene with 5 trees, 3 rocks, and a player spawn point
   ```
3. Click **"Generate with AI"**
4. Wait a few seconds for OpenAI to generate the scene
5. Review the preview showing nodes and structure
6. Enter a save path (or use default): `res://scenes/forest.tscn`
7. Click **"Save Scene"**
8. The scene file is created and appears in your FileSystem dock!

**Example Prompts:**
- "A 2D platformer level with platforms, spikes, and a goal"
- "A menu screen with title, play button, and quit button"
- "A player character with a sprite and collision shape"
- "An enemy patrol setup with 3 waypoints"

### Generate a Script with AI

1. In Godot editor, click: **Project → Tools → Generate Script with AI**
2. Enter a description, e.g.:
   ```
   A player controller that moves with WASD and jumps with Space
   ```
3. Select what class it extends (default: Node):
   - `CharacterBody2D` - For 2D characters
   - `RigidBody2D` - For physics objects
   - `Node` - For generic logic
   - `Control` - For UI elements
4. Click **"Generate with AI"**
5. Wait for AI to generate the code
6. Review the generated GDScript in the preview
7. Enter save path: `res://scripts/player.gd`
8. Click **"Save Script"**
9. The script is created and ready to attach!

**Example Descriptions:**
- "Player movement with WASD, jump with space, and double jump"
- "Enemy AI that patrols between points and chases player when close"
- "Health system with damage, healing, and death"
- "UI manager that shows/hides menus with fade transitions"

---

## 🚀 API Usage from Code

### From GDScript

```gdscript
extends Node

@onready var backend_api = get_node("/root/BackendAPI")

func _ready():
    generate_player_script()

func generate_player_script():
    var result = await backend_api.generate_script(
        "A player that moves with arrow keys",
        "CharacterBody2D",
        "res://scripts/player.gd"
    )
    
    if result.success:
        print("Script created: ", result.data.path)
        print("Code: ", result.data.code)
    else:
        print("Error: ", result.message)

func generate_level_scene():
    var result = await backend_api.generate_scene(
        "A platformer level with 10 platforms",
        "res://scenes/level_1.tscn"
    )
    
    if result.success:
        print("Scene created!")
        print("Nodes: ", result.data.sceneData.nodes)
```

### From Command Line (curl)

```bash
# Generate a scene
curl -X POST http://localhost:3000/api/ai/generate-scene \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A simple menu with 3 buttons",
    "savePath": "scenes/menu.tscn"
  }'

# Generate a script
curl -X POST http://localhost:3000/api/ai/generate-script \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Enemy AI that patrols",
    "extendsClass": "CharacterBody2D",
    "savePath": "scripts/enemy.gd"
  }'
```

---

## 📋 Available API Methods

### BackendAPI (Autoload)

```gdscript
# AI Generation
await backend_api.generate_scene(prompt: String, save_path: String = "") -> Dictionary
await backend_api.generate_script(description: String, extends_class: String = "Node", save_path: String = "") -> Dictionary
await backend_api.refine_code(code: String, feedback: String, save_path: String = "") -> Dictionary

# File Operations
await backend_api.get_file(path: String) -> Dictionary
await backend_api.create_file(path: String, content: String, file_type: String = "other") -> Dictionary
await backend_api.update_file(path: String, content: String) -> Dictionary
await backend_api.delete_file(path: String) -> Dictionary
await backend_api.move_file(old_path: String, new_path: String) -> Dictionary
await backend_api.list_files(pattern: String = "") -> Dictionary

# Project Operations
await backend_api.get_project_info() -> Dictionary
await backend_api.validate_project() -> Dictionary
await backend_api.get_settings() -> Dictionary
await backend_api.update_settings(settings: Dictionary) -> Dictionary

# Scene Operations
await backend_api.list_scenes() -> Dictionary
await backend_api.get_scene(path: String) -> Dictionary
await backend_api.update_scene(path: String, scene_data: Dictionary) -> Dictionary

# Script Operations
await backend_api.list_scripts() -> Dictionary
await backend_api.get_script(path: String) -> Dictionary
await backend_api.update_script(path: String, content: String) -> Dictionary
```

---

## 🔍 Testing

### Test Backend API

```bash
# Test health
curl http://localhost:3000/api/health

# Test AI scene generation
curl -X POST http://localhost:3000/api/ai/generate-scene \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A test scene with one node"}'

# Test AI script generation
curl -X POST http://localhost:3000/api/ai/generate-script \
  -H "Content-Type: application/json" \
  -d '{"description": "A simple test script", "extendsClass": "Node"}'
```

### Test from Godot

Create a test scene with this script:

```gdscript
extends Node

func _ready():
    test_ai_generation()

func test_ai_generation():
    var backend_api = get_node("/root/BackendAPI")
    
    # Test scene generation
    print("Testing scene generation...")
    var scene_result = await backend_api.generate_scene("A simple test scene")
    print("Scene result: ", scene_result)
    
    # Test script generation
    print("Testing script generation...")
    var script_result = await backend_api.generate_script("A test script", "Node")
    print("Script result: ", script_result)
```

---

## 🐛 Troubleshooting

### Backend not responding
**Problem**: Plugin shows "Backend not responding"
**Solution**:
```bash
# Check if backend is running
curl http://localhost:3000/api/health

# If not, start it:
cd backend
npm run dev
```

### OpenAI API errors
**Problem**: "OpenAI API key not configured" or "AI generation failed"
**Solutions**:
1. Make sure you added OPENAI_API_KEY to `backend/.env`
2. Verify your OpenAI API key is valid
3. Check you have credits: https://platform.openai.com/account/usage
4. Restart backend: `npm run dev`

### Plugin not showing in Godot
**Problem**: Don't see "Backend Integration" in plugins
**Solution**:
1. Make sure all files are in place:
   ```
   addons/backend_integration/plugin.gd
   addons/backend_integration/plugin.cfg
   addons/backend_api/backend_api_client.gd
   addons/backend_integration/ui/
   ```
2. Restart Godot
3. Check console for errors

### Generated files not appearing
**Problem**: Files generated but not visible
**Solution**:
1. Click **Project → Reload Current Project**
2. Or: **FileSystem dock → Right-click → Reimport**
3. Files are saved via backend, may need manual refresh

---

## 💡 Tips & Best Practices

### Writing Good Prompts

**For Scenes:**
- Be specific about node types and hierarchy
- Mention quantities: "5 trees", "3 buttons"
- Include positioning if important
- Example: "A UI panel with a title label at the top and 3 buttons (Play, Options, Quit) in a vertical box container"

**For Scripts:**
- Describe the behavior clearly
- Mention input methods (WASD, mouse, etc.)
- Include important variables (speed, health, etc.)
- Example: "A player controller for CharacterBody2D that moves at 300 speed with WASD, jumps with Space (jump force 400), and has double jump ability"

### Iterative Development

1. Generate initial version
2. Test in Godot
3. If needed, use "Refine Code" with feedback
4. Or manually edit and improve

### Batch Generation

Create a script to generate multiple files:

```gdscript
func batch_generate():
    var backend = get_node("/root/BackendAPI")
    
    # Generate multiple enemies
    for i in range(3):
        await backend.generate_script(
            "Enemy type " + str(i) + " with unique behavior",
            "CharacterBody2D",
            "res://scripts/enemy_" + str(i) + ".gd"
        )
    
    print("Batch generation complete!")
```

---

## 📊 What's Possible Now

✅ **Generate entire game levels** with one prompt
✅ **Create AI behaviors** for NPCs and enemies
✅ **Build UI layouts** automatically
✅ **Generate boilerplate code** instantly
✅ **Prototype quickly** without manual file creation
✅ **Iterate with AI** using refinement
✅ **Automate repetitive tasks** programmatically

---

## 🎓 Example Workflow

### Creating a Complete Player System

1. **Generate player scene:**
   - Prompt: "A 2D player with sprite, collision shape, and animation player"
   - Save: `res://entities/player.tscn`

2. **Generate player controller:**
   - Description: "Player movement with WASD at 200 speed, jump with space, animation control"
   - Extends: `CharacterBody2D`
   - Save: `res://scripts/player_controller.gd`

3. **Generate health system:**
   - Description: "Health system with max_health 100, damage function, death signal"
   - Extends: `Node`
   - Save: `res://scripts/health_system.gd`

4. **Attach scripts in Godot editor**
5. **Test and refine**
6. **Profit!** 🎉

---

## 📞 Support

### Documentation
- Backend API: `backend/README.md`
- Implementation Plan: `GODOT_BACKEND_INTEGRATION_PLAN.md`
- Full Examples: `backend/API_EXAMPLES.md`

### Checking Logs
- Backend logs: Terminal where `npm run dev` is running
- Godot logs: Output panel in Godot editor

### Common Commands
```bash
# Backend
cd backend
npm run dev        # Start development server
npm run build      # Build for production
npm test           # Run tests

# Check API is working
curl http://localhost:3000/api/health
```

---

## 🚀 You're Ready!

Everything is set up and working. Just:
1. ✅ Add OpenAI API key to `backend/.env`
2. ✅ Start backend: `npm run dev`
3. ✅ Enable plugin in Godot
4. ✅ Start generating with AI!

**Have fun building games faster with AI! 🎮🤖**

