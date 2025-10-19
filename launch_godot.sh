#!/bin/bash
# Launch Godot Editor with this project

cd "$(dirname "$0")"

echo "=================================================="
echo "  Launching Godot Editor"
echo "=================================================="
echo ""
echo "Project: Godot AI Backend Integration"
echo "Path: $(pwd)"
echo ""
echo "Make sure backend is running:"
echo "  cd backend && npm run dev"
echo ""
echo "=================================================="
echo ""

# Launch Godot editor
./bin/godot.macos.editor.arm64 --editor --path . "$@"

