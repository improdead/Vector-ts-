# WARP.md

Changes implemented (timestamped)

- Backend
  - Set default port to 3001 and bound project root mapping to actual Godot project directory.
  - Added robust JSON parsing in OpenAI service to handle code fences and stray prose from the model. Clear error bubbles up with context.
  - Kept existing routes and logging; logs now sufficient to trace writes and failures.
- Godot addon
  - Renamed BackendAPI.get_script(path) to get_script_file(path) to avoid overriding Node.get_script() and breaking autoload compilation.
  - Dialogs now defensively use get_node_or_null("/root/BackendAPI") and surface a clear status if missing.
  - Fixed generate_game_example.gd to avoid invalid string arithmetic; uses repeat() and separated prints.

How to run backend (terminal)

1) cd backend
2) echo "PORT=3001" > .env
   Add your OPENAI_API_KEY and, if needed, GODOT_PROJECT_PATH=/absolute/path/to/project
3) npm run build
4) npm start

Health checks

- curl http://127.0.0.1:3001/api/health
- curl http://127.0.0.1:3001/ (root metadata)

AI generation examples (replace PROMPT)

- Scene (dry run):
  curl -sS -X POST http://127.0.0.1:3001/api/ai/generate-scene \
    -H 'Content-Type: application/json' \
    -d '{"prompt":"A simple 2D scene with a Node2D root and a Sprite2D child"}' | jq

- Scene (save):
  curl -sS -X POST http://127.0.0.1:3001/api/ai/generate-scene \
    -H 'Content-Type: application/json' \
    -d '{"prompt":"Create a menu scene with buttons","savePath":"res://scenes/Menu.tscn"}' | jq

- Script (save):
  curl -sS -X POST http://127.0.0.1:3001/api/ai/generate-script \
    -H 'Content-Type: application/json' \
    -d '{"description":"A 2D player controller","extendsClass":"CharacterBody2D","savePath":"res://scripts/Player.gd"}' | jq

Notes

- If the model returns non-JSON, backend trims code fences and extracts the first JSON object. On persistent failure it returns a 500 with a helpful preview.
- All file writes log as: info: Wrote file: res://path {"service":"godot-file-manager",...}
- Godot project path is auto-derived from backend/dist to the repository root. Override with GODOT_PROJECT_PATH if needed.
