extends Node
## Example: Generate a Complete Game Setup with AI
##
## This demonstrates how to use the AI to generate multiple game files.
## Attach this to any node and run to see it in action!

@onready var api = get_node("/root/BackendAPI")

func _ready():
	var line := "=".repeat(60)
	print(line)
	print("🎮 GENERATING GAME WITH AI")
	print(line)
	await get_tree().create_timer(1.0).timeout
	
	# Check API connection
	var health = await api.health_check()
	if not health.success:
		push_error("Backend not running! Start it with: cd backend && npm run dev")
		return
	
	print("")
	print("✓ Backend connected!")
	print("")
	print("Generating game files...")
	print("")
	
	# Generate player controller
	await generate_player()
	await get_tree().create_timer(1.0).timeout
	
	# Generate enemy AI
	await generate_enemy()
	await get_tree().create_timer(1.0).timeout
	
	# Generate collectible
	await generate_collectible()
	
	print("")
	print(line)
	print("🎉 GAME GENERATION COMPLETE!")
	print(line)
	print("")
	print("Check your FileSystem dock for new files!")
	print("Files created:")
	print("  • res://scripts/player_controller.gd")
	print("  • res://scripts/enemy_ai.gd")
	print("  • res://scripts/collectible.gd")

func generate_player():
	print("📝 Generating player controller...")
	
	var result = await api.generate_script(
		"A 2D player controller that moves left and right with A and D keys at speed 300. Jumps with Space key with jump force 500. Applies gravity and uses move_and_slide(). Includes animation logic.",
		"CharacterBody2D",
		"res://scripts/player_controller.gd"
	)
	
	if result.success:
		print("✓ Player controller generated!")
		print("   Path: res://scripts/player_controller.gd")
	else:
		print("✗ Failed: " + result.get("message", "Unknown error"))

func generate_enemy():
	print("\n📝 Generating enemy AI...")
	
	var result = await api.generate_script(
		"Enemy AI that patrols left and right. Changes direction when hitting a wall. Detects player in range and chases. Has health of 3 and dies when health reaches 0.",
		"CharacterBody2D",
		"res://scripts/enemy_ai.gd"
	)
	
	if result.success:
		print("✓ Enemy AI generated!")
		print("   Path: res://scripts/enemy_ai.gd")
	else:
		print("✗ Failed: " + result.get("message", "Unknown error"))

func generate_collectible():
	print("\n📝 Generating collectible script...")
	
	var result = await api.generate_script(
		"Collectible coin that rotates slowly. When player touches it, adds 10 to score, plays sound, and removes itself from scene.",
		"Area2D",
		"res://scripts/collectible.gd"
	)
	
	if result.success:
		print("✓ Collectible script generated!")
		print("   Path: res://scripts/collectible.gd")
	else:
		print("✗ Failed: " + result.get("message", "Unknown error"))

