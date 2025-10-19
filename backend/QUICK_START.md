# Quick Start Guide

Get the Godot File Manager Backend running in 5 minutes!

## Prerequisites

- Node.js 18+ and npm
- A Godot project directory

## Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the project path:**
   
   The backend needs to know where your Godot project is located. Create a `.env` file:
   
   ```bash
   # .env
   PORT=3000
   NODE_ENV=development
   GODOT_PROJECT_PATH=../
   LOG_LEVEL=info
   CORS_ORIGIN=*
   ```
   
   Update `GODOT_PROJECT_PATH` to point to your Godot project directory.

4. **Start the server:**
   ```bash
   npm run dev
   ```

   You should see:
   ```
   Server started on port 3000
   Environment: development
   Godot project path: /path/to/your/project
   API available at http://localhost:3000/api
   ```

## Test the API

Open a new terminal and try these commands:

```bash
# Check if server is running
curl http://localhost:3000/api/health

# Get project information
curl http://localhost:3000/api/project

# List all files
curl http://localhost:3000/api/files

# List just scripts
curl http://localhost:3000/api/scripts
```

## Your First API Call from Godot

Create a new GDScript file in your Godot project:

```gdscript
extends Node

func _ready():
    test_api()

func test_api():
    var http = HTTPRequest.new()
    add_child(http)
    http.request_completed.connect(_on_request_completed)
    http.request("http://localhost:3000/api/project")

func _on_request_completed(result, response_code, headers, body):
    var json = JSON.parse_string(body.get_string_from_utf8())
    print("Project name: ", json.data.name)
    print("Total scripts: ", json.data.scripts.size())
```

Run the scene and check the output console!

## Common Issues

### Port Already in Use
```bash
# Change the port in .env
PORT=3001
```

### Project Not Found
Make sure `GODOT_PROJECT_PATH` points to a directory containing `project.godot`:
```bash
# Correct - points to the Godot project root
GODOT_PROJECT_PATH=../my-godot-game

# Incorrect - points to a subdirectory
GODOT_PROJECT_PATH=../my-godot-game/scripts
```

### Permission Denied
Ensure the backend has read/write permissions:
```bash
chmod -R u+rw /path/to/godot/project
```

## Next Steps

- Read the full [README.md](README.md) for detailed API documentation
- Check out [API_EXAMPLES.md](API_EXAMPLES.md) for usage examples
- Run tests: `npm test`
- Build for production: `npm run build && npm start`

## Development Tips

### Hot Reload
The dev server automatically reloads when you change code. Just save and test!

### View Logs
Logs are written to:
- `error.log` - Error messages only
- `combined.log` - All log messages

### Test a Single File
```bash
npm test -- tests/parsers/sceneParser.test.ts
```

### Debugging
Add breakpoints in VS Code:
1. Set a breakpoint in your code
2. Run "Debug: Start Debugging" (F5)
3. Select "Node.js" environment

## Example: Create and Edit a Script

```bash
# Create a new script
curl -X POST http://localhost:3000/api/files \
  -H "Content-Type: application/json" \
  -d '{
    "path": "scripts/hello.gd",
    "content": "extends Node\n\nfunc _ready():\n\tprint(\"Hello from API!\")",
    "type": "script"
  }'

# Read it back
curl http://localhost:3000/api/files/scripts/hello.gd

# Update it
curl -X PUT http://localhost:3000/api/files/scripts/hello.gd \
  -H "Content-Type: application/json" \
  -d '{
    "content": "extends Node\n\nfunc _ready():\n\tprint(\"Updated from API!\")"
  }'

# Delete it
curl -X DELETE http://localhost:3000/api/files/scripts/hello.gd
```

## Example: Modify a Scene

```bash
# Get scene data
curl http://localhost:3000/api/scenes/main.tscn > scene.json

# Edit scene.json with your favorite editor
# Then update it:
curl -X PUT http://localhost:3000/api/scenes/main.tscn \
  -H "Content-Type: application/json" \
  -d @scene.json
```

## Production Deployment

For production use:

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Set production environment:**
   ```bash
   export NODE_ENV=production
   export PORT=3000
   export GODOT_PROJECT_PATH=/var/www/godot-project
   ```

3. **Use a process manager (PM2):**
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name godot-api
   pm2 save
   pm2 startup
   ```

4. **Set up nginx reverse proxy (optional):**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Need Help?

- Check the [README.md](README.md) for full documentation
- Review [API_EXAMPLES.md](API_EXAMPLES.md) for code examples
- Run `npm test` to ensure everything is working
- Check logs in `error.log` and `combined.log`

Happy coding! 🎮

