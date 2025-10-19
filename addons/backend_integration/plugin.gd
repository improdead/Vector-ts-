@tool
extends EditorPlugin
## Backend Integration Plugin
##
## Integrates TypeScript backend with Godot editor for AI-powered file generation

var generate_scene_dialog: AcceptDialog
var generate_script_dialog: AcceptDialog
var _autoload_added: bool = false

func _enter_tree() -> void:
	print("[BackendIntegration] Plugin loaded")
	
	# Add autoload for BackendAPI if not already configured in Project Settings
	if not ProjectSettings.has_setting("autoload/BackendAPI"):
		add_autoload_singleton("BackendAPI", "res://addons/backend_api/backend_api_client.gd")
		_autoload_added = true
	
	# Load dialog scenes
	generate_scene_dialog = preload("res://addons/backend_integration/ui/generate_scene_dialog.tscn").instantiate()
	generate_script_dialog = preload("res://addons/backend_integration/ui/generate_script_dialog.tscn").instantiate()
	
	# Add dialogs to editor
	EditorInterface.get_base_control().add_child(generate_scene_dialog)
	EditorInterface.get_base_control().add_child(generate_script_dialog)
	
	# Connect signals
	generate_scene_dialog.scene_generated.connect(_on_scene_generated)
	generate_script_dialog.script_generated.connect(_on_script_generated)
	
	# NOTE: Menu items removed - AI generation now happens via Vector sidebar only
	
	# Check backend connection after a short delay
	get_tree().create_timer(1.0).timeout.connect(_check_backend_connection)

func _exit_tree() -> void:
	print("[BackendIntegration] Plugin unloaded")
	
	# Remove autoload only if we added it here
	if _autoload_added and ProjectSettings.has_setting("autoload/BackendAPI"):
		remove_autoload_singleton("BackendAPI")
		_autoload_added = false
	
	# Remove dialogs
	if generate_scene_dialog:
		EditorInterface.get_base_control().remove_child(generate_scene_dialog)
		generate_scene_dialog.queue_free()
	
	if generate_script_dialog:
		EditorInterface.get_base_control().remove_child(generate_script_dialog)
		generate_script_dialog.queue_free()
	
	# NOTE: Menu items removed - AI generation now happens via Vector sidebar only

func _check_backend_connection() -> void:
	var backend_api = get_node_or_null("/root/BackendAPI")
	if backend_api == null:
		push_warning("[BackendIntegration] ⚠ BackendAPI autoload missing. Make sure the plugin is enabled and scripts compiled.")
		return
	
	var targets := [
		{"host": "127.0.0.1", "port": 3001},
		{"host": "127.0.0.1", "port": 3000},
		{"host": "localhost", "port": 3001},
		{"host": "localhost", "port": 3000},
	]
	var connected := false
	for t in targets:
		backend_api.connect_to_backend(t.host, t.port)
		var result = await backend_api.health_check()
		if result.success:
			print("[BackendIntegration] ✓ Connected to backend @ %s:%d" % [t.host, t.port])
			print("[BackendIntegration] Use the Vector sidebar (right panel) for AI generation")
			connected = true
			break
	
	if not connected:
		push_warning("[BackendIntegration] ⚠ Backend not responding on any of: 127.0.0.1:3001, 127.0.0.1:3000, localhost:3001, localhost:3000")
		push_warning("[BackendIntegration]   Try: cd backend && npm run dev  (or npm start)")

func _on_scene_generated(scene_data: Dictionary, path: String) -> void:
	print("[BackendIntegration] Scene generated: ", path)
	# Could add additional logic here, like automatically opening the scene

func _on_script_generated(code: String, path: String) -> void:
	print("[BackendIntegration] Script generated: ", path)
	# Could add additional logic here, like automatically opening the script in editor

