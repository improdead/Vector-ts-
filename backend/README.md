# Godot File Manager Backend

A TypeScript Express.js REST API for managing Godot project files. This backend provides endpoints to read, edit, and move Godot scenes, scripts, resources, and project settings.

## Features

- 📁 **File Management**: Create, read, update, delete, and move files
- 🎬 **Scene Parsing**: Parse and modify `.tscn` scene files
- 📜 **Script Handling**: Manage GDScript (`.gd`) and C# (`.cs`) scripts
- 🎨 **Resource Management**: Handle `.tres` resource files
- ⚙️ **Project Settings**: Read and update `project.godot` configuration
- ✅ **Validation**: Built-in file validation and error handling
- 🔒 **Security**: Path traversal protection and input validation
- 📝 **Logging**: Comprehensive logging with Winston
- 🧪 **Testing**: Jest test suite included

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   Create a `.env` file in the backend directory:
   ```bash
   PORT=3000
   NODE_ENV=development
   GODOT_PROJECT_PATH=../
   LOG_LEVEL=info
   CORS_ORIGIN=*
   ```

## Usage

### Development Mode

Start the server with hot-reload:
```bash
npm run dev
```

### Production Build

Build and run in production:
```bash
npm run build
npm start
```

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Linting

```bash
npm run lint
npm run lint:fix
```

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### Health Check
- `GET /api/health` - Check server status

#### Project
- `GET /api/project` - Get project information
- `GET /api/project/validate` - Validate project structure

#### Settings
- `GET /api/settings` - Get project settings (project.godot)
- `PUT /api/settings` - Update project settings

#### Files
- `GET /api/files` - List all files
  - Query params: `?pattern=search_term`
- `GET /api/files/:path` - Get file content
  - Query params: `?parsed=true` (to get parsed data)
- `POST /api/files` - Create new file
  ```json
  {
    "path": "scripts/player.gd",
    "content": "extends CharacterBody2D",
    "type": "script"
  }
  ```
- `PUT /api/files/:path` - Update file content
  ```json
  {
    "content": "updated content"
  }
  ```
- `DELETE /api/files/:path` - Delete file
- `POST /api/files/:path/move` - Move/rename file
  ```json
  {
    "newPath": "new/location/file.gd"
  }
  ```

#### Scenes
- `GET /api/scenes` - List all scene files
- `GET /api/scenes/:path` - Get scene details (parsed)
- `PUT /api/scenes/:path` - Update scene

#### Scripts
- `GET /api/scripts` - List all script files
- `GET /api/scripts/:path` - Get script content and metadata
- `PUT /api/scripts/:path` - Update script content
  ```json
  {
    "content": "extends Node\n\nfunc _ready():\n\tpass"
  }
  ```

#### Resources
- `GET /api/resources` - List all resource files
- `GET /api/resources/:path` - Get resource details (parsed)
- `PUT /api/resources/:path` - Update resource

### Response Format

All responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message"
}
```

### Error Codes

- `VALIDATION_ERROR` (400) - Invalid request data
- `FILE_NOT_FOUND` (404) - File doesn't exist
- `FILE_EXISTS` (409) - File already exists
- `DIRECTORY_NOT_FOUND` (404) - Directory doesn't exist
- `INVALID_PATH` (400) - Invalid file path
- `READ_ERROR` (500) - Failed to read file
- `WRITE_ERROR` (500) - Failed to write file
- `DELETE_ERROR` (500) - Failed to delete file
- `MOVE_ERROR` (500) - Failed to move file
- `PROJECT_NOT_FOUND` (404) - No project.godot found
- `INTERNAL_ERROR` (500) - Unexpected server error

## Architecture

### Directory Structure

```
backend/
├── src/
│   ├── config/           # Configuration management
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Express middleware
│   ├── parsers/          # Godot file parsers
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── types/            # TypeScript types
│   ├── utils/            # Helper functions
│   └── server.ts         # Entry point
├── tests/                # Test files
├── dist/                 # Compiled output
└── package.json
```

### Key Components

1. **Parsers**: Handle Godot file format parsing
   - `GodotProjectParser` - `.godot` files (INI format)
   - `SceneParser` - `.tscn` scene files
   - `ResourceParser` - `.tres` resource files

2. **Services**: Business logic layer
   - `FileSystemService` - File I/O operations
   - `ProjectService` - Project-level operations
   - `ParserService` - Parser routing
   - `ValidationService` - File validation

3. **Controllers**: HTTP request handling
   - Validation
   - Error handling
   - Response formatting

4. **Middleware**:
   - `errorHandler` - Global error handling
   - `validator` - Request validation with Joi
   - `logger` - Winston logging

## Integration with Godot

### Method 1: HTTP Requests from GDScript

```gdscript
extends Node

func _ready():
    get_project_info()

func get_project_info():
    var http = HTTPRequest.new()
    add_child(http)
    http.request_completed.connect(_on_request_completed)
    http.request("http://localhost:3000/api/project")

func _on_request_completed(result, response_code, headers, body):
    var json = JSON.parse_string(body.get_string_from_utf8())
    print("Project: ", json.data.name)
```

### Method 2: External Tool Integration

The backend can be used as part of a CI/CD pipeline or development toolchain to:
- Validate project files
- Automate scene modifications
- Generate reports
- Batch file operations

## Security Considerations

- ✅ Path traversal protection
- ✅ Input validation with Joi
- ✅ Helmet security headers
- ✅ CORS configuration
- ⚠️ **Important**: This backend is designed for local development use. Additional security measures (authentication, rate limiting, etc.) should be added for production deployment.

## Development

### Adding New Endpoints

1. Create controller in `src/controllers/`
2. Add routes in `src/routes/index.ts`
3. Add validation schemas if needed
4. Write tests in `tests/`

### Adding New File Types

1. Create parser extending `BaseParser` in `src/parsers/`
2. Update `ParserService` to route to new parser
3. Add type definitions in `src/types/godot.types.ts`
4. Create controller for the new type if needed

## Troubleshooting

### Port Already in Use
```bash
# Change PORT in .env file
PORT=3001
```

### Project Not Found
Ensure `GODOT_PROJECT_PATH` in `.env` points to a valid Godot project directory containing `project.godot`.

### Permission Errors
Ensure the backend has read/write permissions for the Godot project directory.

## Future Enhancements

- [ ] WebSocket support for real-time updates
- [ ] OpenAPI/Swagger documentation
- [ ] Authentication and authorization
- [ ] Rate limiting
- [ ] File watching for automatic updates
- [ ] Batch operations
- [ ] Undo/redo functionality
- [ ] Binary file support (images, audio, etc.)

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Ensure all tests pass
5. Submit a pull request

## Support

For issues and questions, please open an issue on the repository.

