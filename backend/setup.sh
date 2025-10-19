#!/bin/bash

# Godot File Manager Backend Setup Script

echo "🎮 Godot File Manager Backend Setup"
echo "===================================="
echo ""

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check for npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cat > .env << EOF
PORT=3000
NODE_ENV=development
GODOT_PROJECT_PATH=../
LOG_LEVEL=info
CORS_ORIGIN=*
EOF
    echo "✅ .env file created"
    echo ""
    echo "⚠️  Please update GODOT_PROJECT_PATH in .env to point to your Godot project"
else
    echo "ℹ️  .env file already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update GODOT_PROJECT_PATH in .env file"
echo "2. Run 'npm run dev' to start the development server"
echo "3. Visit http://localhost:3000/api to see available endpoints"
echo ""
echo "For more information, see:"
echo "- README.md for full documentation"
echo "- QUICK_START.md for a quick start guide"
echo "- API_EXAMPLES.md for usage examples"
echo ""

