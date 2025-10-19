# Vector AI Sidebar Implementation Documentation

## Overview
This document tracks the implementation of the Vector AI sidebar feature in the Godot 4.5 editor. The Vector AI sidebar provides an AI assistant interface directly within the Godot editor, accessible as a new dock tab alongside Inspector, Node, and History.

## Current Status
**Phase 1: Frontend UI (Completed)**
- Created basic UI structure with placeholder functionality
- Integrated into editor dock system
- No backend/AI functionality implemented yet

## Implementation Date
October 18, 2025

---

## File Structure

### New Files Created

#### 1. `/editor/vector/` (New Directory)
All Vector AI related code is contained in this directory following Godot's modular editor architecture.

#### 2. `/editor/vector/vector_dock.h`
**Purpose:** Header file for VectorDock class

**Key Components:**
- `VectorDock` class inheriting from `VBoxContainer`
- UI component pointers:
  - `title_label`: Main title display
  - `subtitle_label`: Subtitle/instructions display
  - `content_scroll`: Scrollable container for AI conversation
  - `content_container`: VBoxContainer inside scroll
  - `mode_selector`: OptionButton for "Composer" vs "Ask" modes
  - `input_field`: LineEdit for user input
  - `add_button`: Button for adding context ("+")
  - `submit_button`: Button for submitting queries (">")

**Methods:**
- `_on_mode_changed(int p_index)`: Callback for mode switching (placeholder)
- `_on_submit_pressed()`: Callback for submit button (placeholder)
- `_on_add_pressed()`: Callback for add button (placeholder)
- `_on_input_submitted(const String &p_text)`: Callback for Enter key (placeholder)
- `_save_layout_to_config()`: Persist dock settings
- `_load_layout_from_config()`: Restore dock settings

#### 3. `/editor/vector/vector_dock.cpp`
**Purpose:** Implementation of VectorDock class

**UI Layout Structure:**
```
VectorDock (VBoxContainer)
├── header_container (VBoxContainer)
│   ├── title_label: "Welcome to Vector Engine"
│   └── subtitle_label: "What game would you like to make/explain?"
├── spacer (8px)
├── content_scroll (ScrollContainer - expandable)
│   └── content_container (VBoxContainer)
│       └── placeholder_label: "AI conversation will appear here..."
├── spacer (8px)
└── bottom_bar (HBoxContainer)
    ├── mode_selector (OptionButton: "Composer", "Ask")
    ├── input_field (LineEdit: "Ask VectorAI anything...")
    ├── add_button ("+")
    └── submit_button (">")
```

**Key Features:**
- Title displays "Welcome to Vector Engine" (16pt font)
- Subtitle in gray: "What game would you like to make/explain?"
- Main content area is scrollable and vertically expandable
- Bottom bar with mode selector and input controls
- Placeholder callbacks ready for future functionality

#### 4. `/editor/vector/SCsub`
**Purpose:** SCons build script for the vector module

**Content:**
```python
#!/usr/bin/env python
from misc.utility.scons_hints import *

Import("env")

env.add_source_files(env.editor_sources, "*.cpp")
```

This automatically includes all .cpp files in the vector directory in the editor build.

---

## Modified Files

### 1. `/editor/editor_node.h`

**Line ~97** - Added forward declaration:
```cpp
class VectorDock;
```
Added after `class HistoryDock;` declaration.

**Line ~270** - Added member variable:
```cpp
VectorDock *vector_dock = nullptr;
```
Added after `HistoryDock *history_dock = nullptr;` declaration.

**Purpose:** Declares VectorDock class for use in EditorNode and stores a pointer to the dock instance.

---

### 2. `/editor/editor_node.cpp`

**Line ~88** - Added include statement:
```cpp
#include "editor/vector/vector_dock.h"
```
Added after `#include "editor/docks/history_dock.h"`

**Line ~8382** - Instantiated VectorDock:
```cpp
vector_dock = memnew(VectorDock);
```
Added immediately after `history_dock = memnew(HistoryDock);`

**Line ~8403** - Registered dock with EditorDockManager:
```cpp
// Vector: Full height right, behind History.
editor_dock_manager->add_dock(vector_dock, TTRC("Vector"), EditorDockManager::DOCK_SLOT_RIGHT_UL, ED_SHORTCUT_AND_COMMAND("docks/open_vector", TTRC("Open Vector Dock")), "Script");
```

**Parameters explained:**
- `vector_dock`: The dock instance
- `TTRC("Vector")`: Translatable tab title
- `EditorDockManager::DOCK_SLOT_RIGHT_UL`: Position (right side, upper-left slot)
- `ED_SHORTCUT_AND_COMMAND(...)`: Creates keyboard shortcut for opening dock
- `"Script"`: Icon name (using Script icon as placeholder)

**Line ~8416** - Updated default layout:
```cpp
default_layout->set_value(docks_section, "dock_5", "Inspector,Node,History,Vector");
```
Changed from `"Inspector,Node,History"` to include `"Vector"` tab.

**Purpose:** This ensures Vector tab appears by default in the right upper-left dock slot.

---

## Architecture & Design Decisions

### Why VectorDock inherits from VBoxContainer
- Consistent with other docks (HistoryDock, NodeDock, etc.)
- Provides natural vertical stacking of UI elements
- Integrates seamlessly with Godot's editor dock system

### Dock Slot Selection
- **DOCK_SLOT_RIGHT_UL**: Right side, upper-left position
- Places Vector tab alongside Inspector, Node, and History
- Easy access without disrupting main workflow

### UI Component Choices
1. **ScrollContainer for content area**: Allows conversation history to grow
2. **LineEdit vs TextEdit**: Single-line input for cleaner, chat-like interface
3. **OptionButton for modes**: Clean dropdown for "Composer" vs "Ask" modes
4. **Separate buttons for actions**: "+" for context, ">" for submit

### Icon Selection
- Currently using "Script" icon as placeholder
- Can be replaced with custom VectorAI icon in future

---

## How the Dock System Works

### Registration Process
1. **Instantiation**: `vector_dock = memnew(VectorDock);`
2. **Registration**: `editor_dock_manager->add_dock(...)`
3. **Layout Config**: Added to default_layout dock_5 configuration

### Dock Slots Explained
Godot editor has 8 dock slots arranged as:
```
LEFT_UL  | LEFT_UR  | CENTER | RIGHT_UL | RIGHT_UR
LEFT_BL  | LEFT_BR  |        | RIGHT_BL | RIGHT_BR
```

Vector uses **RIGHT_UL** (dock_5 in config) which contains:
- Inspector (default active)
- Node
- History
- **Vector** (newly added)

### Tab Order
Tabs appear in the order they're registered. Vector appears after History because it's registered last.

---

## Current Functionality (Placeholders)

### Working Features
- ✅ Tab appears in editor
- ✅ UI renders correctly
- ✅ Mode selector shows "Composer" and "Ask" options
- ✅ Input field accepts text
- ✅ Buttons are clickable
- ✅ Layout persists across editor restarts

### Non-Functional (Placeholders)
- ❌ Mode switching has no effect
- ❌ Submit button does nothing
- ❌ Add button does nothing
- ❌ Input submission has no action
- ❌ No AI backend integration
- ❌ No conversation history display
- ❌ No context management

---

## Future Implementation Plan

### Phase 2: Backend Integration (Not Yet Started)
**Goal:** Connect to AI backend service

**Tasks:**
1. Add HTTP/WebSocket client for AI API communication
2. Implement request/response handling
3. Add API key management (EditorSettings)
4. Create error handling and retry logic
5. Add loading indicators

**Estimated Files to Create/Modify:**
- `/editor/vector/vector_api_client.h/cpp`
- `/editor/vector/vector_settings.h/cpp`
- Modify `vector_dock.cpp` to use API client

### Phase 3: Conversation UI (Not Yet Started)
**Goal:** Display AI responses in conversation format

**Tasks:**
1. Create message bubble UI components
2. Implement markdown rendering
3. Add code highlighting for responses
4. Enable copy/paste functionality
5. Add conversation history scrolling
6. Implement message timestamps

**Estimated Files to Create/Modify:**
- `/editor/vector/vector_message.h/cpp`
- `/editor/vector/vector_conversation.h/cpp`
- Modify `vector_dock.cpp` to display messages

### Phase 4: Context Management (Not Yet Started)
**Goal:** Provide scene/code context to AI

**Tasks:**
1. Detect active scene/script
2. Extract relevant node/code information
3. Add file attachment system
4. Implement context preview
5. Add context filtering options

**Estimated Files to Create/Modify:**
- `/editor/vector/vector_context_provider.h/cpp`
- Modify `vector_dock.cpp` to handle context

### Phase 5: Advanced Features (Future)
- Composer mode with multi-step workflows
- Code generation and insertion
- Scene generation from descriptions
- Integration with Godot documentation
- Custom AI model selection
- Conversation export/import
- Voice input support

---

## Building Instructions

### Compile with Vector Module
The Vector module is automatically included in standard Godot builds. No special flags needed:

```bash
scons platform=<platform>
```

### Verify Integration
After building:
1. Launch Godot editor
2. Look for "Vector" tab in right panel (alongside Inspector/Node/History)
3. Click Vector tab to open the AI sidebar

---

## Testing Checklist

### UI Testing
- [ ] Vector tab appears in right panel
- [ ] Tab can be selected/activated
- [ ] Title displays correctly
- [ ] Subtitle displays correctly
- [ ] Mode selector shows "Composer" and "Ask"
- [ ] Input field accepts text
- [ ] Buttons are visible and clickable
- [ ] Layout persists after closing/reopening tab
- [ ] Layout persists after restarting editor
- [ ] Dock can be moved to other slots
- [ ] Dock can be undocked to separate window

### Theme Testing
- [ ] UI respects editor theme
- [ ] Dark theme renders correctly
- [ ] Light theme renders correctly
- [ ] Custom themes work properly
- [ ] Font sizes scale with UI scale setting

---

## Known Issues

### Current Limitations
1. **No Functionality**: All buttons are placeholders
2. **Static Content**: Content area only shows placeholder text
3. **Icon**: Using "Script" icon temporarily
4. **No Persistence**: Mode selection doesn't persist (ready but not saved yet)

### Future Considerations
1. **Performance**: Need to optimize message rendering for long conversations
2. **Memory**: Conversation history may need size limits
3. **Network**: Need offline mode handling
4. **Security**: API key storage needs encryption
5. **Accessibility**: Need keyboard navigation support

---

## Code Style & Conventions

Following Godot's coding standards:
- Class names: PascalCase (`VectorDock`)
- Member variables: snake_case with pointer suffix (`title_label`)
- Methods: snake_case with underscore prefix for private (`_on_submit_pressed`)
- Constants: UPPER_SNAKE_CASE
- Includes: Standard Godot license header
- Comments: Descriptive for public APIs, minimal for obvious code

---

## Integration Points

### Where Vector Connects to Godot

1. **Editor Dock System** (`EditorDockManager`)
   - Handles tab container management
   - Manages dock positioning and layout
   - Persists dock configuration

2. **Editor Settings** (Future)
   - Will store API keys
   - Will store user preferences
   - Will store conversation history

3. **Scene Tree** (Future)
   - Will read current scene structure
   - Will provide context to AI
   - Will enable scene generation

4. **Script Editor** (Future)
   - Will read current scripts
   - Will enable code suggestions
   - Will enable code generation

5. **File System** (Future)
   - Will access project files
   - Will enable file attachments
   - Will enable batch operations

---

## Troubleshooting

### Vector Tab Doesn't Appear
1. Check build logs for compilation errors
2. Verify SCsub is in correct location
3. Ensure editor_node.cpp modifications are applied
4. Try resetting editor layout: Editor → Editor Layout → Default

### UI Looks Wrong
1. Check theme settings
2. Verify UI scale setting
3. Try different editor theme
4. Check console for theme-related errors

### Build Errors
1. Ensure all files have correct headers
2. Check include paths
3. Verify SCsub syntax
4. Clean build and rebuild: `scons -c && scons`

---

## API Reference (Future)

### VectorDock Public Methods
```cpp
// Will be populated as functionality is added
void send_message(const String &p_message);
void clear_conversation();
void set_mode(Mode p_mode);
Mode get_mode() const;
```

### Signals (Future)
```cpp
// Planned signals for plugin integration
signal message_sent(String message);
signal response_received(String response);
signal mode_changed(int mode);
```

---

## Contributing Guidelines

### Adding New Features
1. Create feature branch from main
2. Implement in `/editor/vector/` directory
3. Follow Godot coding style
4. Add documentation comments
5. Update this document
6. Test thoroughly
7. Submit pull request

### Code Review Checklist
- [ ] Follows Godot style guide
- [ ] Includes license header
- [ ] No memory leaks (check memnew/memdelete pairs)
- [ ] Handles errors gracefully
- [ ] Updates documentation
- [ ] Backward compatible with existing saves

---

## License

Same as Godot Engine (MIT License). See COPYRIGHT.txt in root directory.

---

## Contact & Support

For issues, questions, or contributions related to Vector AI:
- Create issue on GitHub repository
- Tag with "vector-ai" label
- Provide editor version and steps to reproduce

---

## Changelog

### v0.1.0 (October 18, 2025)
- ✅ Initial UI implementation
- ✅ Created vector dock structure
- ✅ Integrated with editor dock system
- ✅ Added mode selector (Composer/Ask)
- ✅ Added input field and buttons
- ✅ Created documentation

### Future Versions
- v0.2.0: Backend API integration
- v0.3.0: Conversation UI
- v0.4.0: Context management
- v1.0.0: Production ready

---

## Summary

The Vector AI sidebar is now integrated into the Godot editor as a frontend-only implementation. The UI structure is complete and ready for backend functionality to be added. The modular design in `/editor/vector/` directory makes it easy to extend without impacting other editor systems.

Next steps involve implementing the AI backend connection and conversation management system.

