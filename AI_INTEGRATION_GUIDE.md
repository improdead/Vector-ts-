# AI Integration Guide - Vector Engine

## Overview

This Godot 4.5 engine has been enhanced with native AI capabilities for game development. The AI integration allows developers to accelerate game development by generating scenes and scripts using natural language.

## Architecture

### Frontend (C++)
- **Vector Sidebar**: Native editor panel for AI interaction
- Located in `editor/vector/`
- Integrated directly into Godot editor as a dock panel

### Backend (TypeScript)
- **API Server**: Handles AI requests and file generation
- Located in `backend/`
- Communicates with OpenAI to generate game content
- Manages Godot project files (.gd scripts, .tscn scenes)

## Features

### 1. Vector Sidebar (Right Panel)

The Vector sidebar appears in the right panel alongside Inspector, Node, and History tabs.

#### Two Modes:

**Composer Mode** (Default)
- Generates scenes and scripts based on your description
- AI decides what files to create
- Examples:
  - "Create a player controller with WASD movement"
  - "Make a platformer level with moving platforms"
  - "Create a main menu with play and quit buttons"

**Ask Mode**
- Queries your current project
- Answers questions about your game structure
- Examples:
  - "What scenes do I have?"
  - "How many scripts are in my project?"
  - "Tell me about my project structure"

### 2. Backend API

The TypeScript backend provides endpoints for:
- `/api/ai/compose` - Composer mode (generates multiple files)
- `/api/project/query` - Ask mode (queries project info)
- `/api/ai/generate-scene` - Generate single scene
- `/api/ai/generate-script` - Generate single script

## Setup Instructions

### 1. Configure OpenAI API Key

Create a `.env` file in the `backend/` directory:

```bash
cd backend
echo "OPENAI_API_KEY=your_api_key_here" > .env
```

Get your API key from: https://platform.openai.com/api-keys

### 2. Start the Backend Server

```bash
cd backend
npm install  # First time only
npm run dev  # Start development server
```

The backend will run on `http://localhost:3000`

### 3. Build and Launch Godot

From the project root:

```bash
scons platform=macos  # or linux/windows
./bin/godot.macos.editor.arm64
```

### 4. Open Project

When Godot launches, it will automatically open this project.

## Using the AI Features

### Generating Content (Composer Mode)

1. Open the **Vector** tab in the right panel
2. Ensure **Composer** mode is selected (default)
3. Type your request: "Create a player script with jump physics"
4. Press Enter or click the submit button (>)
5. The AI will generate files in:
   - `res://scripts/` - GDScript files
   - `res://scenes/` - Scene files

### Querying Project (Ask Mode)

1. Switch to **Ask** mode in the Vector sidebar
2. Type your question: "What scripts do I have?"
3. The AI will analyze your project and respond

### Add Context (Coming Soon)

The (+) button will allow you to attach specific files for context.

## File System

The FileSystem dock now shows ONLY your game project files:
- `addons/` - Your plugins and extensions
- `backend/` - Backend API code (hidden in editor)
- `scripts/` - Generated and custom scripts
- `scenes/` - Generated and custom scenes

Engine source code (core/, editor/, etc.) is hidden from view using `.gdignore` files.

## Project Structure

```
godot-4.5/
├── addons/
│   ├── backend_api/         # GDScript API client
│   └── backend_integration/ # Plugin (Tools menu removed)
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── composerController.ts    # Composer mode
│   │   │   ├── projectQueryController.ts # Ask mode
│   │   │   └── aiController.ts          # AI generation
│   │   ├── services/
│   │   │   └── openaiService.ts         # OpenAI integration
│   │   └── routes/
│   │       └── index.ts                 # API routes
│   ├── package.json
│   └── .env                             # API keys
├── editor/vector/
│   ├── vector_dock.cpp                  # Vector sidebar
│   ├── vector_backend_client.cpp        # Backend communication
│   └── vector_message.cpp               # Message UI
├── project.godot                        # Project configuration
└── test_api_example.gd                  # Example usage script

# Hidden from FileSystem (via .gdignore):
├── core/           # Engine core
├── drivers/        # Engine drivers
├── editor/         # Engine editor
├── modules/        # Engine modules
├── platform/       # Platform code
├── servers/        # Engine servers
└── thirdparty/     # Third-party libraries
```

## API Examples

### GDScript Usage

```gdscript
extends Node

@onready var api = get_node("/root/BackendAPI")

func _ready():
    # Generate a script
    var result = await api.generate_script(
        "A health system with damage and healing",
        "Node",
        "res://scripts/health_system.gd"
    )
    
    if result.success:
        print("Script created:", result.data.path)
    
    # Generate a scene
    result = await api.generate_scene(
        "A main menu with buttons",
        "res://scenes/main_menu.tscn"
    )
    
    if result.success:
        print("Scene created:", result.data.path)
```

## Backend Development

### Adding New Endpoints

1. Create controller in `backend/src/controllers/`
2. Add route in `backend/src/routes/index.ts`
3. Rebuild: `npm run build`
4. Restart server: `npm run dev`

### Frontend Development

1. Modify C++ files in `editor/vector/`
2. Rebuild Godot: `scons platform=macos`
3. Launch: `./bin/godot.macos.editor.arm64`

## Troubleshooting

### Backend Not Connected

**Symptom**: "Backend not connected" message in Vector sidebar

**Solution**:
```bash
cd backend
npm run dev
```

### OpenAI API Errors

**Symptom**: "OpenAI API key not configured"

**Solution**:
1. Check `backend/.env` exists
2. Verify `OPENAI_API_KEY=sk-...` is set
3. Restart backend server

### File Generation Fails

**Symptom**: No files created

**Solution**:
1. Check backend logs: `backend/combined.log`
2. Verify OpenAI API key has credits
3. Check file paths are valid (must start with `res://`)

### FileSystem Shows Engine Source

**Symptom**: See core/, editor/, etc. in FileSystem

**Solution**:
1. Verify `.gdignore` files exist in those directories
2. Restart Godot editor
3. FileSystem > Rescan

## Advanced Usage

### Custom AI Prompts

The AI understands Godot-specific concepts:

**Nodes**: Node2D, Node3D, CharacterBody2D, RigidBody2D, Area2D, etc.
**Features**: Signals, exports, ready functions, process loops
**Patterns**: State machines, component systems, managers

**Good Prompts**:
- "Create a CharacterBody2D with WASD movement and jump"
- "Make an inventory system with add/remove items"
- "Build a health bar UI that updates when health changes"

**Bad Prompts**:
- "Make a game" (too vague)
- "Fix my code" (use refine endpoint instead)

### Refining Generated Code

```gdscript
var result = await api.refine_code(
    current_code,
    "Add double jump functionality",
    "res://scripts/player.gd"
)
```

## Best Practices

1. **Be Specific**: Detailed prompts get better results
2. **Iterate**: Start simple, then refine with feedback
3. **Review Code**: Always review AI-generated code
4. **Version Control**: Use git to track AI changes
5. **Test Regularly**: Test generated scenes immediately

## Security Notes

- Never commit `.env` file (contains API key)
- API key in `.env` is for development only
- Backend runs locally, no external data sharing
- OpenAI processes prompts according to their privacy policy

## Performance

- First generation takes ~5-10 seconds
- Subsequent generations are faster
- Complex requests may take longer
- Backend caches project information

## Known Limitations

1. AI may generate Godot 3.x syntax (will be fixed)
2. Complex scenes may need manual adjustment
3. Generated code needs testing
4. Large projects may slow Ask mode queries

## Support

- Backend logs: `backend/combined.log`
- Backend errors: `backend/error.log`
- Server logs: `backend/server.log`

## Future Enhancements

- [ ] Context attachment (files, scenes)
- [ ] Visual scene editing suggestions
- [ ] Code refactoring suggestions
- [ ] Project-wide refactoring
- [ ] Custom AI model training
- [ ] Offline mode with local models

## Credits

- Godot Engine: https://godotengine.org
- OpenAI API: https://openai.com
- TypeScript Backend: Express.js

---

**Version**: 1.0.0  
**Last Updated**: October 18, 2025  
**Godot Version**: 4.5

