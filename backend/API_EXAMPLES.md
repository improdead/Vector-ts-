# API Usage Examples

This document provides practical examples for using the Godot File Manager API.

## Prerequisites

```bash
# Start the server
npm run dev
```

Server will be running at `http://localhost:3000`

## Using curl

### Get Project Information

```bash
curl http://localhost:3000/api/project
```

Response:
```json
{
  "success": true,
  "data": {
    "name": "My Godot Project",
    "path": "project.godot",
    "configVersion": 5,
    "scenes": ["main.tscn", "player.tscn"],
    "scripts": ["player.gd", "enemy.gd"],
    "resources": ["theme.tres"]
  }
}
```

### List All Files

```bash
# List all files
curl http://localhost:3000/api/files

# List files with pattern
curl "http://localhost:3000/api/files?pattern=.gd"
```

### Get File Content

```bash
# Get raw content
curl http://localhost:3000/api/files/scripts/player.gd

# Get parsed content (for scenes/resources)
curl "http://localhost:3000/api/scenes/main.tscn?parsed=true"
```

### Create a New Script

```bash
curl -X POST http://localhost:3000/api/files \
  -H "Content-Type: application/json" \
  -d '{
    "path": "scripts/new_script.gd",
    "content": "extends Node\n\nfunc _ready():\n\tpass",
    "type": "script"
  }'
```

### Update a File

```bash
curl -X PUT http://localhost:3000/api/files/scripts/player.gd \
  -H "Content-Type: application/json" \
  -d '{
    "content": "extends CharacterBody2D\n\nvar speed = 300.0\n\nfunc _physics_process(delta):\n\tmove_and_slide()"
  }'
```

### Move/Rename a File

```bash
curl -X POST http://localhost:3000/api/files/scripts/old_name.gd/move \
  -H "Content-Type: application/json" \
  -d '{
    "newPath": "scripts/new_name.gd"
  }'
```

### Delete a File

```bash
curl -X DELETE http://localhost:3000/api/files/scripts/temp.gd
```

### Get Scene Details

```bash
curl http://localhost:3000/api/scenes/main.tscn
```

Response:
```json
{
  "success": true,
  "data": {
    "format": 3,
    "uid": "uid://example123",
    "nodes": [
      {
        "name": "Root",
        "type": "Node",
        "properties": {}
      }
    ],
    "subResources": [],
    "externalResources": []
  }
}
```

### Get Script with Metadata

```bash
curl http://localhost:3000/api/scripts/player.gd
```

Response:
```json
{
  "success": true,
  "data": {
    "path": "player.gd",
    "content": "extends CharacterBody2D\n...",
    "language": "gdscript",
    "className": "Player",
    "extends": "CharacterBody2D"
  }
}
```

### Update Project Settings

```bash
curl -X PUT http://localhost:3000/api/settings \
  -H "Content-Type: application/json" \
  -d '{
    "application": {
      "config/name": "Updated Project Name"
    }
  }'
```

## Using JavaScript/TypeScript

### Fetch API

```javascript
// Get project info
async function getProjectInfo() {
  const response = await fetch('http://localhost:3000/api/project');
  const data = await response.json();
  console.log(data);
}

// Create a new script
async function createScript() {
  const response = await fetch('http://localhost:3000/api/files', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      path: 'scripts/ai_controller.gd',
      content: 'extends Node\n\nfunc _ready():\n\tprint("AI Ready")',
      type: 'script',
    }),
  });
  const data = await response.json();
  console.log(data);
}

// Update script content
async function updateScript(path, newContent) {
  const response = await fetch(`http://localhost:3000/api/files/${path}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: newContent,
    }),
  });
  return response.json();
}
```

### Axios

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// List all scenes
async function listScenes() {
  const { data } = await api.get('/scenes');
  return data.data;
}

// Get and modify a scene
async function modifyScene() {
  // Get scene
  const { data: response } = await api.get('/scenes/main.tscn');
  const scene = response.data;
  
  // Modify scene data
  scene.nodes.push({
    name: 'NewNode',
    type: 'Node2D',
    properties: {
      position: 'Vector2(100, 100)',
    },
  });
  
  // Update scene
  await api.put('/scenes/main.tscn', scene);
}

// Error handling
async function safeFileOperation() {
  try {
    const { data } = await api.get('/files/nonexistent.gd');
    console.log(data);
  } catch (error) {
    if (error.response) {
      console.error('Error:', error.response.data.message);
      console.error('Code:', error.response.data.error);
    }
  }
}
```

## Using Python

### requests library

```python
import requests

BASE_URL = 'http://localhost:3000/api'

# Get project info
def get_project_info():
    response = requests.get(f'{BASE_URL}/project')
    return response.json()

# List all scripts
def list_scripts():
    response = requests.get(f'{BASE_URL}/scripts')
    data = response.json()
    return data['data']

# Create a new script
def create_script(path, content):
    response = requests.post(
        f'{BASE_URL}/files',
        json={
            'path': path,
            'content': content,
            'type': 'script'
        }
    )
    return response.json()

# Update script
def update_script(path, new_content):
    response = requests.put(
        f'{BASE_URL}/files/{path}',
        json={'content': new_content}
    )
    return response.json()

# Batch operation example
def batch_update_scripts():
    scripts = list_scripts()
    for script in scripts:
        if 'deprecated' in script['name']:
            # Add warning comment
            content = requests.get(f'{BASE_URL}/files/{script["path"]}').text
            new_content = '# WARNING: This script is deprecated\n' + content
            update_script(script['path'], new_content)

# Example usage
if __name__ == '__main__':
    info = get_project_info()
    print(f"Project: {info['data']['name']}")
    
    scripts = list_scripts()
    print(f"Total scripts: {len(scripts)}")
```

## Using GDScript (Godot)

### HTTP Request

```gdscript
extends Node

const API_BASE = "http://localhost:3000/api"

func _ready():
    get_project_files()

func get_project_files():
    var http = HTTPRequest.new()
    add_child(http)
    http.request_completed.connect(_on_files_loaded)
    http.request(API_BASE + "/files")

func _on_files_loaded(result, response_code, headers, body):
    if response_code == 200:
        var json = JSON.parse_string(body.get_string_from_utf8())
        if json.success:
            print("Files: ", json.data.files)
    else:
        print("Error loading files")

func create_script(path: String, content: String):
    var http = HTTPRequest.new()
    add_child(http)
    http.request_completed.connect(_on_script_created)
    
    var data = JSON.stringify({
        "path": path,
        "content": content,
        "type": "script"
    })
    
    var headers = ["Content-Type: application/json"]
    http.request(API_BASE + "/files", headers, HTTPClient.METHOD_POST, data)

func _on_script_created(result, response_code, headers, body):
    var json = JSON.parse_string(body.get_string_from_utf8())
    if json.success:
        print("Script created successfully!")
    else:
        print("Error: ", json.message)

func update_scene_node(scene_path: String):
    # Get scene
    var http_get = HTTPRequest.new()
    add_child(http_get)
    http_get.request_completed.connect(_on_scene_loaded)
    http_get.request(API_BASE + "/scenes/" + scene_path)

func _on_scene_loaded(result, response_code, headers, body):
    var json = JSON.parse_string(body.get_string_from_utf8())
    if json.success:
        var scene_data = json.data
        
        # Modify scene
        scene_data.nodes.append({
            "name": "DynamicNode",
            "type": "Sprite2D",
            "properties": {
                "position": "Vector2(200, 200)"
            }
        })
        
        # Update scene
        update_scene("main.tscn", scene_data)

func update_scene(scene_path: String, scene_data: Dictionary):
    var http = HTTPRequest.new()
    add_child(http)
    
    var data = JSON.stringify(scene_data)
    var headers = ["Content-Type: application/json"]
    http.request(API_BASE + "/scenes/" + scene_path, headers, HTTPClient.METHOD_PUT, data)
```

## Common Workflows

### 1. Backup All Scripts

```bash
#!/bin/bash
mkdir -p backups
curl http://localhost:3000/api/scripts | \
  jq -r '.data[].path' | \
  while read path; do
    curl "http://localhost:3000/api/files/$path" > "backups/$path"
  done
```

### 2. Add Header to All Scripts

```python
import requests

BASE_URL = 'http://localhost:3000/api'

header = """# ============================================
# Project: My Game
# Author: Developer
# License: MIT
# ============================================

"""

response = requests.get(f'{BASE_URL}/scripts')
scripts = response.json()['data']

for script in scripts:
    # Get current content
    content_response = requests.get(f'{BASE_URL}/files/{script["path"]}')
    content = content_response.text
    
    # Skip if already has header
    if 'Project: My Game' in content:
        continue
    
    # Add header
    new_content = header + content
    
    # Update
    requests.put(
        f'{BASE_URL}/files/{script["path"]}',
        json={'content': new_content}
    )
    print(f'Updated: {script["path"]}')
```

### 3. Validate All Files

```javascript
async function validateProject() {
  const response = await fetch('http://localhost:3000/api/project/validate');
  const result = await response.json();
  
  if (result.data.valid) {
    console.log('✅ Project is valid!');
  } else {
    console.log('❌ Validation errors:');
    result.data.errors.forEach(error => console.log(`  - ${error}`));
  }
}
```

## Error Handling Best Practices

```javascript
async function robustFileOperation(path) {
  try {
    const response = await fetch(`http://localhost:3000/api/files/${path}`);
    const data = await response.json();
    
    if (!data.success) {
      switch (data.error) {
        case 'FILE_NOT_FOUND':
          console.log('File does not exist, creating...');
          // Create file
          break;
        case 'VALIDATION_ERROR':
          console.error('Invalid file format:', data.message);
          break;
        case 'INVALID_PATH':
          console.error('Invalid path provided');
          break;
        default:
          console.error('Unknown error:', data.message);
      }
    }
    
    return data;
  } catch (error) {
    console.error('Network error:', error);
    return null;
  }
}
```

## Rate Limiting Considerations

While the current implementation doesn't have rate limiting, for production use:

```javascript
// Implement simple rate limiting on client side
class RateLimitedAPI {
  constructor(baseURL, requestsPerSecond = 10) {
    this.baseURL = baseURL;
    this.minDelay = 1000 / requestsPerSecond;
    this.lastRequest = 0;
  }
  
  async request(endpoint, options) {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequest;
    
    if (timeSinceLastRequest < this.minDelay) {
      await new Promise(resolve => 
        setTimeout(resolve, this.minDelay - timeSinceLastRequest)
      );
    }
    
    this.lastRequest = Date.now();
    return fetch(this.baseURL + endpoint, options);
  }
}

const api = new RateLimitedAPI('http://localhost:3000/api', 5);
```

