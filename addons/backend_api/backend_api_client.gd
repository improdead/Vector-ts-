extends Node
## Backend API Client for Godot
##
## Connects to the TypeScript backend and provides methods for file operations
## and AI-powered generation.

signal connected()
signal disconnected()
signal request_completed(result: Dictionary)
signal request_failed(error: String)

const DEFAULT_HOST = "127.0.0.1"
const DEFAULT_PORT = 3001
const REQUEST_TIMEOUT = 30.0

var base_url: String = ""
var is_connected: bool = false
var _http_request: HTTPRequest

func _ready() -> void:
	_http_request = HTTPRequest.new()
	add_child(_http_request)
	_http_request.timeout = REQUEST_TIMEOUT
	_http_request.request_completed.connect(_on_request_completed)
	
	# Auto-connect on startup
	connect_to_backend(DEFAULT_HOST, DEFAULT_PORT)

## Connect to the backend server
func connect_to_backend(host: String = DEFAULT_HOST, port: int = DEFAULT_PORT) -> void:
	base_url = "http://%s:%d/api" % [host, port]
	print("[BackendAPI] Connecting to: ", base_url)
	
	# Test connection with health check
	await health_check()

## Check if backend is healthy
func health_check() -> Dictionary:
	var result = await _make_request("GET", "/health")
	if result.success:
		is_connected = true
		connected.emit()
		print("[BackendAPI] Connected successfully!")
	else:
		is_connected = false
		disconnected.emit()
		push_error("[BackendAPI] Connection failed: " + str(result.error))
	return result

## Make HTTP request to backend
func _make_request(method: String, endpoint: String, data: Dictionary = {}) -> Dictionary:
	var url = base_url + endpoint
	var headers = ["Content-Type: application/json"]
	var body = ""
	
	if method in ["POST", "PUT"] and not data.is_empty():
		body = JSON.stringify(data)
	
	var http_method_enum = {
		"GET": HTTPClient.METHOD_GET,
		"POST": HTTPClient.METHOD_POST,
		"PUT": HTTPClient.METHOD_PUT,
		"DELETE": HTTPClient.METHOD_DELETE
	}
	
	var error = _http_request.request(url, headers, http_method_enum[method], body)
	
	if error != OK:
		push_error("[BackendAPI] Request failed with error: " + str(error))
		return {"success": false, "error": "REQUEST_FAILED"}
	
	var response = await _http_request.request_completed
	return _parse_response(response)

## Parse HTTP response
func _parse_response(response: Array) -> Dictionary:
	var _result = response[0]
	var response_code = response[1]
	var _headers = response[2]
	var body = response[3]
	
	var body_string = body.get_string_from_utf8()
	
	if response_code >= 200 and response_code < 300:
		var json = JSON.parse_string(body_string)
		if json:
			return json
		else:
			return {"success": true, "data": body_string}
	else:
		var error_data = JSON.parse_string(body_string)
		if error_data:
			return error_data
		else:
			return {"success": false, "error": "HTTP_" + str(response_code)}

func _on_request_completed(result: int, response_code: int, _headers: PackedStringArray, body: PackedByteArray) -> void:
	var response_data = _parse_response([result, response_code, _headers, body])
	if response_data.success:
		request_completed.emit(response_data)
	else:
		request_failed.emit(str(response_data.get("error", "UNKNOWN_ERROR")))

#region AI Generation Methods

## Generate a scene using AI
func generate_scene(prompt: String, save_path: String = "") -> Dictionary:
	print("[BackendAPI] Generating scene: ", prompt)
	var data = {"prompt": prompt}
	if save_path != "":
		data["savePath"] = save_path
	return await _make_request("POST", "/ai/generate-scene", data)

## Generate a script using AI
func generate_script(description: String, extends_class: String = "Node", save_path: String = "") -> Dictionary:
	print("[BackendAPI] Generating script: ", description)
	var data = {
		"description": description,
		"extendsClass": extends_class
	}
	if save_path != "":
		data["savePath"] = save_path
	return await _make_request("POST", "/ai/generate-script", data)

## Refine code with AI feedback
func refine_code(code: String, feedback: String, save_path: String = "") -> Dictionary:
	print("[BackendAPI] Refining code with feedback: ", feedback)
	var data = {
		"code": code,
		"feedback": feedback
	}
	if save_path != "":
		data["savePath"] = save_path
	return await _make_request("POST", "/ai/refine-code", data)

#endregion

#region File Operations

## Get file content
func get_file(path: String) -> Dictionary:
	return await _make_request("GET", "/files/" + path)

## Create new file
func create_file(path: String, content: String, file_type: String = "other") -> Dictionary:
	var data = {
		"path": path,
		"content": content,
		"type": file_type
	}
	return await _make_request("POST", "/files", data)

## Update file content
func update_file(path: String, content: String) -> Dictionary:
	var data = {"content": content}
	return await _make_request("PUT", "/files/" + path, data)

## Delete file
func delete_file(path: String) -> Dictionary:
	return await _make_request("DELETE", "/files/" + path)

## Move/rename file
func move_file(old_path: String, new_path: String) -> Dictionary:
	var data = {"newPath": new_path}
	return await _make_request("POST", "/files/" + old_path + "/move", data)

## List all files
func list_files(pattern: String = "") -> Dictionary:
	var endpoint = "/files"
	if pattern != "":
		endpoint += "?pattern=" + pattern
	return await _make_request("GET", endpoint)

#endregion

#region Project Operations

## Get project info
func get_project_info() -> Dictionary:
	return await _make_request("GET", "/project")

## Validate project
func validate_project() -> Dictionary:
	return await _make_request("GET", "/project/validate")

## Get project settings
func get_settings() -> Dictionary:
	return await _make_request("GET", "/settings")

## Update project settings
func update_settings(settings: Dictionary) -> Dictionary:
	return await _make_request("PUT", "/settings", settings)

#endregion

#region Scene Operations

## List all scenes
func list_scenes() -> Dictionary:
	return await _make_request("GET", "/scenes")

## Get scene details
func get_scene(path: String) -> Dictionary:
	return await _make_request("GET", "/scenes/" + path)

## Update scene
func update_scene(path: String, scene_data: Dictionary) -> Dictionary:
	return await _make_request("PUT", "/scenes/" + path, scene_data)

#endregion

#region Script Operations

## List all scripts
func list_scripts() -> Dictionary:
	return await _make_request("GET", "/scripts")

## Get script content
func get_script_file(path: String) -> Dictionary:
	return await _make_request("GET", "/scripts/" + path)

## Update script
func update_script(path: String, content: String) -> Dictionary:
	var data = {"content": content}
	return await _make_request("PUT", "/scripts/" + path, data)

#endregion

