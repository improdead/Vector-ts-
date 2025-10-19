@tool
extends AcceptDialog
## Script Generation Dialog
##
## UI dialog for generating GDScript files using AI

signal script_generated(code: String, path: String)

@onready var description_text: TextEdit = %DescriptionText
@onready var extends_line: LineEdit = %ExtendsLine
@onready var save_path_line: LineEdit = %SavePath
@onready var preview_text: TextEdit = %PreviewText
@onready var generate_button: Button = %GenerateButton
@onready var save_button: Button = %SaveButton
@onready var status_label: Label = %StatusLabel

var _current_code: String = ""
var _backend_api: Node

func _ready() -> void:
	# Get backend API (defensive: may be missing if autoload not compiled yet)
	_backend_api = get_node_or_null("/root/BackendAPI")
	
	# Connect signals
	generate_button.pressed.connect(_on_generate_pressed)
	save_button.pressed.connect(_on_save_pressed)
	confirmed.connect(_on_confirmed)
	
	# Set defaults
	extends_line.text = "Node"
	save_path_line.text = "res://scripts/generated_script.gd"
	
	# Disable save button initially
	save_button.disabled = true
	
	# Make preview read-only
	preview_text.editable = false

func _on_generate_pressed() -> void:
	var description = description_text.text.strip_edges()
	var extends_class = extends_line.text.strip_edges()
	
	if description.is_empty():
		_show_status("Please enter a description", true)
		return
	
	if extends_class.is_empty():
		extends_class = "Node"
		extends_line.text = extends_class
	
	_show_status("Generating script with AI...", false)
	generate_button.disabled = true
	preview_text.text = "# Generating..."
	
	# Ensure backend is available
	if _backend_api == null:
		_show_status("BackendAPI not available. Enable the plugin and fix errors.", true)
		return
	# Call backend API
	var result = await _backend_api.generate_script(description, extends_class)
	
	generate_button.disabled = false
	
	if result.success:
		_current_code = result.data.code
		preview_text.text = _current_code
		
		var explanation = result.data.get("explanation", "")
		if explanation:
			_show_status("Generated! " + explanation, false)
		else:
			_show_status("Script generated successfully!", false)
		
		save_button.disabled = false
	else:
		var error_msg = result.get("message", "Unknown error")
		_show_status("Error: " + error_msg, true)
		preview_text.text = "# Generation failed:\n# " + error_msg

func _on_save_pressed() -> void:
	var path = save_path_line.text.strip_edges()
	
	if path.is_empty():
		_show_status("Please enter a save path", true)
		return
	
	if not path.ends_with(".gd"):
		path += ".gd"
		save_path_line.text = path
	
	if _current_code.is_empty():
		_show_status("No code to save. Generate first.", true)
		return
	
	_show_status("Saving script...", false)
	save_button.disabled = true
	
	# Ensure backend is available
	if _backend_api == null:
		_show_status("BackendAPI not available. Enable the plugin and fix errors.", true)
		return
	# Save via backend API
	var description = description_text.text.strip_edges()
	var extends_class = extends_line.text.strip_edges()
	var result = await _backend_api.generate_script(description, extends_class, path)
	
	save_button.disabled = false
	
	if result.success:
		_show_status("Script saved to: " + path, false)
		script_generated.emit(_current_code, path)
		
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
			description_text.text = ""
			preview_text.text = "# Enter a description and click Generate"
			status_label.text = ""
			save_button.disabled = true
			_current_code = ""

