# Backend Directory Structure

```
backend/
│
├── 📚 Documentation
│   ├── README.md                    # Complete API documentation
│   ├── QUICK_START.md              # 5-minute setup guide
│   ├── API_EXAMPLES.md             # Code examples in multiple languages
│   ├── IMPLEMENTATION_SUMMARY.md   # What was built and why
│   └── STRUCTURE.md                # This file
│
├── ⚙️ Configuration
│   ├── package.json                # Dependencies and scripts
│   ├── tsconfig.json               # TypeScript configuration
│   ├── jest.config.js              # Testing configuration
│   ├── .eslintrc.js                # Linting rules
│   ├── .gitignore                  # Git ignore patterns
│   └── setup.sh                    # Automated setup script
│
├── 📁 src/ - Source Code
│   │
│   ├── 🎯 server.ts                # Express app entry point
│   │
│   ├── config/
│   │   └── config.ts               # Environment configuration
│   │
│   ├── types/
│   │   └── godot.types.ts          # TypeScript type definitions
│   │
│   ├── utils/
│   │   └── helpers.ts              # Utility functions
│   │
│   ├── parsers/                    # Godot file format parsers
│   │   ├── baseParser.ts           # Abstract base class
│   │   ├── godotProjectParser.ts   # .godot files (INI format)
│   │   ├── sceneParser.ts          # .tscn scene files
│   │   └── resourceParser.ts       # .tres resource files
│   │
│   ├── services/                   # Business logic layer
│   │   ├── fileSystemService.ts    # File I/O operations
│   │   ├── parserService.ts        # Parser routing
│   │   ├── projectService.ts       # Project-level operations
│   │   └── validationService.ts    # Content validation
│   │
│   ├── controllers/                # HTTP request handlers
│   │   ├── fileController.ts       # Generic file operations
│   │   ├── sceneController.ts      # Scene operations
│   │   ├── scriptController.ts     # Script operations
│   │   ├── resourceController.ts   # Resource operations
│   │   └── settingsController.ts   # Project settings
│   │
│   ├── middleware/                 # Express middleware
│   │   ├── errorHandler.ts         # Global error handling
│   │   ├── logger.ts               # Winston logging
│   │   └── validator.ts            # Joi validation
│   │
│   └── routes/
│       └── index.ts                # API route definitions
│
└── 🧪 tests/ - Test Suite
    ├── api/                        # API endpoint tests
    │   ├── health.test.ts
    │   └── files.test.ts
    │
    ├── parsers/                    # Parser unit tests
    │   ├── sceneParser.test.ts
    │   └── godotProjectParser.test.ts
    │
    └── services/                   # Service integration tests
        └── fileSystemService.test.ts
```

## Component Relationships

```
┌─────────────────────────────────────────────┐
│              HTTP Request                    │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│           Routes (index.ts)                  │
│  - Route definitions                         │
│  - Request validation                        │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│            Controllers                       │
│  - fileController                            │
│  - sceneController                           │
│  - scriptController                          │
│  - resourceController                        │
│  - settingsController                        │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│             Services                         │
│  ┌─────────────────────────────────────┐    │
│  │  FileSystemService                  │    │
│  │  - Read/Write/Delete/Move files     │    │
│  └──────┬──────────────────────────────┘    │
│         │                                    │
│  ┌──────▼──────────────────────────────┐    │
│  │  ProjectService                     │    │
│  │  - Project info & validation        │    │
│  └──────┬──────────────────────────────┘    │
│         │                                    │
│  ┌──────▼──────────────────────────────┐    │
│  │  ParserService                      │    │
│  │  - Route to appropriate parser      │    │
│  └──────┬──────────────────────────────┘    │
│         │                                    │
│  ┌──────▼──────────────────────────────┐    │
│  │  ValidationService                  │    │
│  │  - Validate content & paths         │    │
│  └─────────────────────────────────────┘    │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│             Parsers                          │
│  - GodotProjectParser (.godot)               │
│  - SceneParser (.tscn)                       │
│  - ResourceParser (.tres)                    │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│         File System / Godot Project          │
└──────────────────────────────────────────────┘
```

## Request Flow Example

### Creating a New Script

```
1. POST /api/files
   ↓
2. routes/index.ts
   - Validates request body with Joi schema
   ↓
3. fileController.createFile()
   - Checks if file exists
   - Validates file content
   ↓
4. validationService.validateFile()
   - Path validation
   - Content validation
   ↓
5. fileSystemService.writeFile()
   - Ensures directory exists
   - Writes file to disk
   ↓
6. Response: { success: true, message: "File created" }
```

### Getting a Parsed Scene

```
1. GET /api/scenes/main.tscn
   ↓
2. routes/index.ts
   - Routes to sceneController
   ↓
3. sceneController.getScene()
   - Reads file from disk
   ↓
4. fileSystemService.readFile()
   - Validates path
   - Reads file content
   ↓
5. parserService.parse()
   - Routes to SceneParser
   ↓
6. sceneParser.parse()
   - Parses .tscn format
   - Extracts nodes, resources, etc.
   ↓
7. Response: { success: true, data: { parsed scene } }
```

## Key Features by Component

### Parsers
- Parse Godot file formats into structured data
- Serialize data back to Godot format
- Validate file format correctness

### Services
- **FileSystemService**: Safe file operations with validation
- **ProjectService**: High-level project operations
- **ParserService**: Smart routing to correct parser
- **ValidationService**: Multi-level validation

### Controllers
- Handle HTTP requests/responses
- Coordinate between services
- Format API responses
- Error handling

### Middleware
- **errorHandler**: Catch and format errors
- **logger**: Log all requests and errors
- **validator**: Validate incoming requests

## API Endpoint Categories

### 📊 Information
- `/api/health` - Server status
- `/api/project` - Project information
- `/api/project/validate` - Validate project

### ⚙️ Settings
- `/api/settings` - Get/update project.godot

### 📁 Generic Files
- `/api/files` - CRUD operations on any file
- `/api/files/:path/move` - Move/rename files

### 🎬 Specialized
- `/api/scenes/*` - Scene-specific operations
- `/api/scripts/*` - Script-specific operations
- `/api/resources/*` - Resource-specific operations

## Development Workflow

```bash
# 1. Install dependencies
npm install

# 2. Start development server (hot reload)
npm run dev

# 3. Make changes to src/
# Server automatically reloads

# 4. Run tests
npm test

# 5. Check linting
npm run lint

# 6. Build for production
npm run build

# 7. Start production server
npm start
```

## File Naming Conventions

- **Controllers**: `<entity>Controller.ts` (e.g., `fileController.ts`)
- **Services**: `<entity>Service.ts` (e.g., `fileSystemService.ts`)
- **Parsers**: `<format>Parser.ts` (e.g., `sceneParser.ts`)
- **Tests**: `<component>.test.ts` (e.g., `sceneParser.test.ts`)
- **Types**: `<domain>.types.ts` (e.g., `godot.types.ts`)

## Code Organization Principles

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Dependency Injection**: Services are instantiated where needed
3. **Type Safety**: TypeScript interfaces throughout
4. **Error Handling**: Centralized error handling with custom error types
5. **Validation**: Multiple validation layers (path, content, type)
6. **Testing**: Organized by component type
7. **Documentation**: Co-located with code

## Quick Reference

| Need to... | Edit file... |
|------------|-------------|
| Add API endpoint | `routes/index.ts` + new controller |
| Support new file type | New parser + update `parserService.ts` |
| Change validation rules | `middleware/validator.ts` |
| Add business logic | Appropriate service file |
| Change configuration | `config/config.ts` or `.env` |
| Fix file operations | `services/fileSystemService.ts` |
| Update types | `types/godot.types.ts` |
| Add utility function | `utils/helpers.ts` |

## Environment Variables

Located in `.env` file:

```bash
PORT=3000                    # Server port
NODE_ENV=development         # Environment
GODOT_PROJECT_PATH=../       # Path to Godot project
LOG_LEVEL=info               # Logging level
CORS_ORIGIN=*                # CORS origin
```

## Log Files

- `error.log` - Error messages only
- `combined.log` - All log messages

## Common Tasks

### Add a New Endpoint
1. Create/update controller in `controllers/`
2. Add route in `routes/index.ts`
3. Add validation schema if needed
4. Write tests in `tests/api/`

### Add a New Parser
1. Create parser extending `BaseParser`
2. Implement `parse()`, `serialize()`, `validate()`
3. Update `parserService.ts` routing
4. Add types to `godot.types.ts`
5. Write tests

### Add New Service Method
1. Add method to appropriate service
2. Update controller to use it
3. Add types if needed
4. Write unit tests

This structure provides a clean, maintainable, and extensible backend for Godot file management! 🎮

