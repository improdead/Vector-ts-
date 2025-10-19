# 🤖 How to Use AI to Code Your Game

## 🚀 Quick Start

### Prerequisites
1. ✅ Backend running: `cd backend && npm run dev`
2. ✅ OpenAI API key added to `backend/.env`
3. ✅ Godot project opened
4. ✅ Plugin enabled (auto-enabled!)

---

## 🎮 Three Ways to Generate Code

### **1. Menu: Generate Scene with AI** 🎬

**Access:** `Project → Tools → Generate Scene with AI`

**What it does:** Creates `.tscn` scene files with nodes and hierarchy

**Examples:**

```
"A 2D platformer level with 10 platforms, 3 enemies, coins, and a goal flag"

"Main menu with title, 3 buttons (Play/Options/Quit) in vertical layout"

"Player character with Sprite2D, CollisionShape2D, Camera2D, AnimationPlayer"

"Enemy with sprite, collision, detection area, and health bar"
```

**Steps:**
1. Open dialog from menu
2. Enter scene description
3. Click "Generate with AI"
4. Review preview
5. Enter save path (e.g., `res://scenes/level_1.tscn`)
6. Click "Save Scene"

---

### **2. Menu: Generate Script with AI** 📝

**Access:** `Project → Tools → Generate Script with AI`

**What it does:** Creates `.gd` GDScript files with logic

**Examples:**

| Script Type | Description | Extends |
|-------------|-------------|---------|
| **Player Controller** | "Move with WASD at 300 speed, jump with Space force 500, double jump, wall slide" | CharacterBody2D |
| **Enemy AI** | "Patrol between waypoints, chase player when in range, attack on contact" | CharacterBody2D |
| **Health System** | "Health with max 100, take_damage() and heal() functions, emits signals" | Node |
| **Collectible** | "Coin that rotates, adds score on pickup, plays sound, removes self" | Area2D |
| **UI Manager** | "Show/hide menus with fade, update health bar, handle pause" | Control |
| **Game Manager** | "Track score, lives, handle level transitions, game over logic" | Node |

**Steps:**
1. Open dialog from menu
2. Enter description
3. Choose class to extend
4. Click "Generate with AI"
5. Review code preview
6. Enter save path (e.g., `res://scripts/player.gd`)
7. Click "Save Script"

---

### **3. Programmatically from Code** 💻

**What it does:** Generate multiple files in batch

**Example - Generate entire game:**

```gdscript
extends Node

@onready var api = get_node("/root/BackendAPI")

func _ready():
    create_platformer_game()

func create_platformer_game():
    # Player
    await api.generate_script(
        "Player with WASD movement, jumping, animations",
        "CharacterBody2D",
        "res://scripts/player.gd"
    )
    
    # Enemy
    await api.generate_script(
        "Enemy patrol AI with chase behavior",
        "CharacterBody2D",
        "res://scripts/enemy.gd"
    )
    
    # Level
    await api.generate_scene(
        "Platformer level with platforms, enemies, collectibles",
        "res://levels/level_1.tscn"
    )
    
    print("Game generated!")
```

**Try it:**
1. Create a new script: `res://generate_my_game.gd`
2. Copy the code above
3. Attach to a Node
4. Run the scene

---

## 📚 Example: Complete 2D Platformer

### Step 1: Player System
```
🎬 Scene: "Player with Sprite2D, CollisionShape2D, Camera2D, AnimationPlayer"
   Save: res://entities/player.tscn

📝 Script: "Player controller: WASD moves at 300, Space jumps force 500, 
           double jump enabled, coyote time, animations"
   Extends: CharacterBody2D
   Save: res://scripts/player.gd
```

### Step 2: Enemy System
```
🎬 Scene: "Enemy with sprite, collision, Area2D for detection"
   Save: res://entities/enemy.tscn

📝 Script: "Enemy patrols between 2 points at speed 100, chases player 
           when in detection range 200, deals 1 damage on contact"
   Extends: CharacterBody2D
   Save: res://scripts/enemy.gd
```

### Step 3: Collectibles
```
🎬 Scene: "Coin with AnimatedSprite2D and Area2D"
   Save: res://items/coin.tscn

📝 Script: "Collectible that rotates, adds 10 points, plays pickup sound, 
           emits collected signal, removes self"
   Extends: Area2D
   Save: res://scripts/coin.gd
```

### Step 4: Level
```
🎬 Scene: "2D platformer level with 20 platforms at varying heights, 
          5 enemies positioned strategically, 15 coins, 3 moving platforms, 
          spikes as hazards, goal flag at end"
   Save: res://levels/level_1.tscn
```

### Step 5: UI
```
🎬 Scene: "Game UI with health bar in top-left, score in top-right, 
          pause button"
   Save: res://ui/game_ui.tscn

📝 Script: "UI manager that updates health bar and score label, 
           handles pause menu show/hide with animations"
   Extends: Control
   Save: res://scripts/ui_manager.gd
```

### Step 6: Game Logic
```
📝 Script: "Game manager autoload that tracks player score and lives, 
           handles level loading, game over screen, respawning, 
           level completion detection"
   Extends: Node
   Save: res://scripts/game_manager.gd
```

---

## 💡 Pro Tips

### Writing Good Scene Prompts

✅ **Good:**
```
"A boss arena with circular StaticBody2D walls forming boundary, 
4 spawn points at corners, boss health bar at top center, 
dramatic spotlights"
```

❌ **Bad:**
```
"boss room"
```

**Tips:**
- Specify node types (Sprite2D, CollisionShape2D, etc.)
- Include quantities ("5 trees", not "trees")
- Mention layout/positioning
- Describe hierarchy when needed

### Writing Good Script Prompts

✅ **Good:**
```
"Player controller for CharacterBody2D. Left/Right arrow keys move 
at speed 250. Space jumps with force 600. Wall jump enabled by 
pressing opposite direction plus Space while on wall. Dash with 
Shift key, cooldown 1 second. Uses move_and_slide(). Includes 
state machine for idle/run/jump/fall animations."
```

❌ **Bad:**
```
"player movement script"
```

**Tips:**
- Specify input keys
- Include exact numbers (speeds, forces)
- Mention Godot-specific functions
- List all features
- Describe state/behavior clearly
- Mention signals if needed

---

## 🎯 Common Use Cases

### Generate Player Controller
```
Description: "Top-down player controller. WASD moves at speed 200. 
             Mouse click shoots projectile towards cursor. 
             Has health system, takes damage, dies at 0."
Extends: CharacterBody2D
```

### Generate Enemy Behavior
```
Description: "Flying enemy that moves in sine wave pattern. 
             Shoots at player every 2 seconds. Has 5 health. 
             Drops loot on death."
Extends: CharacterBody2D
```

### Generate Inventory System
```
Description: "Inventory system with array of items, max capacity 20. 
             Functions: add_item(), remove_item(), has_item(), 
             get_item_count(). Emits inventory_changed signal."
Extends: Node
```

### Generate State Machine
```
Description: "State machine for enemy. States: Idle, Patrol, Chase, Attack. 
             Transitions based on player distance. Each state has 
             enter/exit/update functions."
Extends: Node
```

---

## 🧪 Test It Now!

### Quick Test Script

1. Create new scene in Godot
2. Add a Node, attach this script:

```gdscript
extends Node

func _ready():
    var api = get_node("/root/BackendAPI")
    
    # Generate a simple script
    var result = await api.generate_script(
        "A simple test script that prints hello",
        "Node"
    )
    
    if result.success:
        print("Generated code:")
        print(result.data.code)
    else:
        print("Error: ", result.message)
```

3. Run scene (F5)
4. Check Output panel

---

## 📊 What Can You Generate?

✅ Player controllers (top-down, platformer, FPS)  
✅ Enemy AI (patrol, chase, swarm, boss patterns)  
✅ UI systems (menus, HUD, inventory, dialogs)  
✅ Game mechanics (health, score, collectibles)  
✅ Level scenes (platforms, obstacles, enemies)  
✅ State machines  
✅ Managers (game, audio, save/load)  
✅ Utility scripts (timers, tweens, effects)  

---

## 🚀 Example: Generate Full Game (Batch)

Run `generate_game_example.gd` to see batch generation:

1. Attach to a Node in your scene
2. Press F5 to run
3. Watch it generate:
   - Player controller
   - Enemy AI
   - Collectible system

Check FileSystem dock for generated files!

---

## ⚠️ Troubleshooting

### "OpenAI API key not configured"
**Solution:** Add key to `backend/.env`:
```bash
echo 'OPENAI_API_KEY=sk-your-key' >> backend/.env
```
Restart backend: `npm run dev`

### "Backend not responding"
**Solution:** Make sure backend is running:
```bash
cd backend && npm run dev
```

### Generated code has errors
**Solution:** Use the "Refine Code" feature (coming soon) or:
- Be more specific in prompt
- Mention Godot version (4.x)
- Include type hints request
- Specify exact function names

---

## 🎉 You're Ready!

**Start generating:**
1. Make sure backend is running with API key
2. Open Godot project
3. Use `Project → Tools → Generate Scene/Script with AI`
4. Start building your game in minutes!

**Happy coding with AI!** 🤖🎮

