# 🎮 How to Open This Godot Project

## ✅ Project is Ready!

I've created a `project.godot` file so you can open this as a Godot project and use the AI integration plugin.

---

## 🚀 Quick Start

### Method 1: Open with Godot Editor (Recommended)

1. **Launch Godot 4.5**
2. In the Project Manager, click **"Import"**
3. Navigate to: `/Users/dekai/Downloads/godot-4.5`
4. Select the `project.godot` file
5. Click **"Import & Edit"**
6. The project will open with the plugin already enabled! ✨

### Method 2: Run from Command Line

```bash
cd /Users/dekai/Downloads/godot-4.5
./bin/godot.macos.editor.arm64 --editor --path .
```

---

## ✅ What's Already Configured

The `project.godot` file includes:

✅ **Plugin Enabled**: Backend Integration plugin is pre-enabled  
✅ **Autoload Set**: BackendAPI is configured as autoload singleton  
✅ **Main Scene**: test_scene.tscn is set as the main scene  
✅ **Icon**: Default Godot icon included  

---

## 🎯 After Opening

Once the project is open in Godot:

1. **Check Plugin Status**:
   - Go to: **Project → Project Settings → Plugins**
   - You should see **"Backend Integration"** with a checkmark ✓
   
2. **Check Console Output**:
   - Look at the **Output** panel at the bottom
   - You should see:
     ```
     [BackendIntegration] Plugin loaded
     [BackendAPI] Connecting to: http://localhost:3000/api
     [BackendAPI] Connected successfully!
     [BackendIntegration] ✓ Connected to backend successfully!
     [BackendIntegration] Ready to generate scenes and scripts with AI
     ```

3. **Access AI Tools**:
   - Go to: **Project → Tools → Generate Scene with AI**
   - Or: **Project → Tools → Generate Script with AI**

---

## 🧪 Test the Integration

### Option 1: Run the Test Scene
1. Press **F5** or click the **Play** button
2. The test scene will run and execute API tests
3. Check the **Output** panel for results

### Option 2: Use the Menu Tools
1. **Project → Tools → Generate Scene with AI**
2. Enter a prompt like: `"A simple 2D scene with a player sprite"`
3. Click **"Generate with AI"**

---

## 📁 Project Structure

```
godot-4.5/
├── project.godot              ← Godot project file
├── icon.svg                   ← Project icon
├── test_scene.tscn           ← Main test scene
├── test_api_example.gd       ← Test script
│
├── addons/                    ← Plugin folder
│   ├── backend_api/
│   │   └── backend_api_client.gd
│   └── backend_integration/
│       ├── plugin.gd
│       ├── plugin.cfg
│       └── ui/
│           ├── generate_scene_dialog.gd
│           ├── generate_scene_dialog.tscn
│           ├── generate_script_dialog.gd
│           └── generate_script_dialog.tscn
│
└── backend/                   ← TypeScript backend
    ├── src/
    └── [backend files...]
```

---

## ⚠️ Important Notes

### Backend Must Be Running
Make sure the backend server is running:
```bash
cd /Users/dekai/Downloads/godot-4.5/backend
npm run dev
```

You should see:
```
Server started on port 3000
API available at http://localhost:3000/api
```

### OpenAI API Key (Optional for Testing)
To use AI features, add your OpenAI API key:
```bash
cd backend
echo 'OPENAI_API_KEY=sk-your-key-here' >> .env
```

Without the API key, you'll see a warning but the plugin will still load and you can test the UI.

---

## 🐛 Troubleshooting

### "Can't run project: no main scene defined"
✅ **Fixed!** The project.godot now includes `run/main_scene="res://test_scene.tscn"`

### Plugin Not Showing
If the plugin doesn't appear:
1. Close Godot
2. Delete `.godot/` folder: `rm -rf /Users/dekai/Downloads/godot-4.5/.godot`
3. Reopen the project
4. Go to Project → Project Settings → Plugins
5. The plugin should appear now

### Backend Not Responding
```bash
# Check if backend is running
curl http://localhost:3000/api/health

# If not, start it
cd backend && npm run dev
```

### Permission Issues with Binary
```bash
chmod +x ./bin/godot.macos.editor.arm64
```

---

## 🎉 You're Ready!

The project is fully configured. Just:
1. Open in Godot 4.5
2. Check that backend is running
3. Use Project → Tools → Generate Scene/Script with AI
4. Start building! 🚀

---

**See Also**:
- `START_HERE.md` - Quick start guide
- `USAGE_GUIDE.md` - Complete usage instructions
- `QUICK_REFERENCE.md` - API reference

