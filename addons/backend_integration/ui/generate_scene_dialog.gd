@tool
extends AcceptDialog
## Scene Generation Dialog
##
## UI dialog for generating Godot scenes using AI

signal scene_generated(scene_data: Dictionary, path: String)

@onready var prompt_text: TextEdit = %PromptText
@onready var save_path_line: LineEdit = %SavePath
@onready var preview_label: RichTextLabel = %PreviewLabel
@onready var generate_button: Button = %GenerateButton
@onready var save_button: Button = %SaveButton
@onready var status_label: Label = %StatusLabel

var _current_scene_data: Dictionary = {}
var _backend_api: Node

func _ready() -> void:
	# Get backend API (defensive: may be missing if autoload not compiled yet)
	_backend_api = get_node_or_null("/root/BackendAPI")
	
	# Connect signals
	generate_button.pressed.connect(_on_generate_pressed)
	save_button.pressed.connect(_on_save_pressed)
	confirmed.connect(_on_confirmed)
	
	# Set default save path
	save_path_line.text = "res://scenes/generated_scene.tscn"
	
	# Disable save button initially
	save_button.disabled = true

func _on_generate_pressed() -> void:
	var prompt = prompt_text.text.strip_edges()
	
	if prompt.is_empty():
		_show_status("Please enter a prompt", true)
		return
	
	_show_status("Generating scene with AI...", false)
	generate_button.disabled = true
	preview_label.text = "[i]Generating...[/i]"
	
	# Ensure backend is available
	if _backend_api == null:
		_show_status("BackendAPI not available. Enable the plugin and fix errors.", true)
		return
	# Call backend API
	var result = await _backend_api.generate_scene(prompt)
	
	generate_button.disabled = false
	
	if result.success:
		_current_scene_data = result.data
		_show_status("Scene generated successfully!", false)
		_update_preview()
		save_button.disabled = false
	else:
		var error_msg = result.get("message", "Unknown error")
		_show_status("Error: " + error_msg, true)
		preview_label.text = "[color=red]Generation failed: " + error_msg + "[/color]"

func _update_preview() -> void:
	if _current_scene_data.is_empty():
		return
	
	var preview_text = "[b]Generated Scene:[/b]\n\n"
	
	if _current_scene_data.has("description"):
		preview_text += "[i]" + _current_scene_data.description + "[/i]\n\n"
	
	preview_text += "[b]Nodes:[/b]\n"
	
	if _current_scene_data.has("sceneData") and _current_scene_data.sceneData.has("nodes"):
		for node in _current_scene_data.sceneData.nodes:
			preview_text += "• " + node.name + " (" + node.type + ")\n"
			if node.has("parent") and node.parent != null:
				preview_text += "  └─ Parent: " + str(node.parent) + "\n"
	
	preview_label.text = preview_text

func _on_save_pressed() -> void:
	var path = save_path_line.text.strip_edges()
	
	if path.is_empty():
		_show_status("Please enter a save path", true)
		return
	
	if not path.ends_with(".tscn"):
		path += ".tscn"
		save_path_line.text = path
	
	_show_status("Saving scene...", false)
	save_button.disabled = true
	
	# Ensure backend is available
	if _backend_api == null:
		_show_status("BackendAPI not available. Enable the plugin and fix errors.", true)
		return
	# Save via backend API
	var prompt = prompt_text.text.strip_edges()
	var result = await _backend_api.generate_scene(prompt, path)
	
	save_button.disabled = false
	
	if result.success:
		_show_status("Scene saved to: " + path, false)
		scene_generated.emit(_current_scene_data, path)
		
		# Refresh the file system
		if Engine.is_editor_hint():
			EditorInterface.get_resource_filesystem().scan()
		
		# Wait a bit then close
		await get_tree().create_timer(1.0).timeout
		hide()
	else:
		var error_msg = result.get("message", "Unknown error")
		_show_status("Error saving: " + error_msg, true)

func _on_confirmed() -> void:
	if not save_button.disabled:
		_on_save_pressed()

func _show_status(message: String, is_error: bool = false) -> void:
	status_label.text = message
	if is_error:
		status_label.add_theme_color_override("font_color", Color.RED)
	else:
		status_label.add_theme_color_override("font_color", Color.WHITE)

func _notification(what: int) -> void:
	if what == NOTIFICATION_VISIBILITY_CHANGED:
		if visible:
			# Reset on show
			prompt_text.text = ""
			preview_label.text = "[i]Enter a prompt and click Generate[/i]"
			status_label.text = ""
			save_button.disabled = true
			_current_scene_data = {}

