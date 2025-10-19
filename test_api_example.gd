extends Node
## Test Example for Backend API Integration
##
## This script demonstrates how to use the BackendAPI to generate
## scenes and scripts programmatically.
##
## Usage: Attach this to any Node and run the scene

@onready var api = get_node("/root/BackendAPI")

func _ready() -> void:
	print("=".repeat(60))
	print("Backend API Integration Test")
	print("=".repeat(60))
	
	# Wait a moment for API to connect
	await get_tree().create_timer(1.0).timeout
	
	# Run tests
	await test_health_check()
	await test_generate_script()
	await test_generate_scene()
	
	print("\n" + "=".repeat(60))
	print("Tests Complete!")
	print("=".repeat(60))

## Test 1: Health Check
func test_health_check() -> void:
	print("\n[Test 1] Health Check")
	print("-".repeat(40))
	
	var result = await api.health_check()
	
	if result.success:
		print("✓ Backend is connected and healthy!")
	else:
		push_error("✗ Backend connection failed!")
		print("  Make sure backend is running: cd backend && npm run dev")

## Test 2: Generate Script
func test_generate_script() -> void:
	print("\n[Test 2] Generate Script")
	print("-".repeat(40))
	
	var result = await api.generate_script(
		"A simple test script that prints 'Hello from AI!' when ready",
		"Node"
		# Note: Not saving to file in this test
	)
	
	if result.success:
		print("✓ Script generated successfully!")
		print("\nGenerated Code:")
		print("-".repeat(40))
		print(result.data.code)
		print("-".repeat(40))
		if result.data.has("explanation"):
			print("\nExplanation: " + result.data.explanation)
	else:
		var error_msg = result.get("message", "Unknown error")
		if "not configured" in error_msg:
			print("⚠ OpenAI API key not configured")
			print("  Add OPENAI_API_KEY to backend/.env to enable AI features")
		else:
			push_error("✗ Generation failed: " + error_msg)

## Test 3: Generate Scene
func test_generate_scene() -> void:
	print("\n[Test 3] Generate Scene")
	print("-".repeat(40))
	
	var result = await api.generate_scene(
		"A simple test scene with one Node2D"
		# Note: Not saving to file in this test
	)
	
	if result.success:
		print("✓ Scene generated successfully!")
		print("\nGenerated Structure:")
		print("-".repeat(40))
		if result.data.has("description"):
			print("Description: " + result.data.description)
		if result.data.has("sceneData") and result.data.sceneData.has("nodes"):
			print("\nNodes:")
			for node in result.data.sceneData.nodes:
				print("  • " + node.name + " (" + node.type + ")")
		print("-".repeat(40))
	else:
		var error_msg = result.get("message", "Unknown error")
		if "not configured" in error_msg:
			print("⚠ OpenAI API key not configured")
			print("  Add OPENAI_API_KEY to backend/.env to enable AI features")
		else:
			push_error("✗ Generation failed: " + error_msg)

## Example: Generate and Save Files
func example_save_files() -> void:
	# This function shows how to generate and save files
	# Uncomment to try it:
	
	# Generate and save a script
	#var script_result = await api.generate_script(
	#	"A player controller with WASD movement",
	#	"CharacterBody2D",
	#	"res://scripts/test_player.gd"
	#)
	#if script_result.success:
	#	print("Script saved to: " + script_result.data.path)
	
	# Generate and save a scene
	#var scene_result = await api.generate_scene(
	#	"A test level with platforms",
	#	"res://scenes/test_level.tscn"
	#)
	#if scene_result.success:
	#	print("Scene saved to: " + scene_result.data.path)
	
	pass

