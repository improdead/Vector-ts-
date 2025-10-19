# Vector AI Sidebar - Quick Start Guide

## What Was Added

A new "Vector" AI assistant tab has been added to the Godot editor interface.

## Location

The Vector tab appears in the **right panel** alongside:
- Inspector
- Node  
- History
- **Vector** ← NEW!

## Files Created

```
editor/vector/
├── vector_dock.h          (Header file)
├── vector_dock.cpp        (Implementation)
└── SCsub                  (Build script)
```

## Files Modified

1. **editor/editor_node.h**
   - Added VectorDock forward declaration
   - Added vector_dock member variable

2. **editor/editor_node.cpp**
   - Added include for vector_dock.h
   - Instantiated vector_dock
   - Registered with dock manager
   - Added to default layout

## How to Build

From the godot-4.5 directory:

```bash
# Clean previous build (optional)
scons -c

# Build for your platform
scons platform=macos      # macOS
# or
scons platform=linux      # Linux  
# or
scons platform=windows    # Windows

# The editor binary will be in bin/
```

## How to Use

1. Build Godot with the changes
2. Launch the editor: `./bin/godot.macos.editor.x86_64` (or your platform)
3. Open any project
4. Look for the **"Vector"** tab in the right panel
5. Click it to open the AI sidebar

## Current UI

```
┌────────────────────────────────────┐
│ Welcome to Vector Engine           │
│ What game would you like to        │
│ make/explain?                      │
├────────────────────────────────────┤
│                                    │
│  AI conversation will appear       │
│  here...                           │
│                                    │
│                                    │
├────────────────────────────────────┤
│ [Composer ▼] [Input field...] [+][>]│
└────────────────────────────────────┘
```

## Features (Current)

✅ Tab appears in editor  
✅ UI renders correctly  
✅ Mode selector (Composer/Ask)  
✅ Input field  
✅ Add (+) and Submit (>) buttons  

## Not Yet Implemented

❌ AI backend connection  
❌ Message sending  
❌ Response display  
❌ Conversation history  

These are **placeholder UI elements** - they don't do anything yet.

## Next Steps

See **VECTOR_AI_IMPLEMENTATION.md** for:
- Detailed architecture
- Full implementation guide
- Future development roadmap
- Integration with AI backend

## Testing the UI

After building, verify:
1. Vector tab appears
2. Can switch to Vector tab
3. Title and subtitle display
4. Mode dropdown works
5. Input field accepts text
6. Buttons are clickable

## Quick Verification

```bash
# After building, check that vector files were compiled
ls -la editor/vector/

# Should show:
# vector_dock.h
# vector_dock.cpp  
# SCsub
```

## Troubleshooting

**Tab doesn't appear?**
- Reset layout: Editor → Editor Layout → Default
- Check build output for errors
- Verify all files are in place

**Build errors?**
- Make sure you're in godot-4.5 directory
- Try clean build: `scons -c && scons`
- Check that all modified files saved correctly

## Documentation

- **VECTOR_AI_IMPLEMENTATION.md** - Complete technical documentation
- **VECTOR_QUICK_START.md** - This file

---

**Status:** Frontend UI complete, ready for backend implementation  
**Version:** 0.1.0  
**Date:** October 18, 2025

