# WHAT DO I NEED.md

Open questions / placeholders

- OPENAI model preference
  - Default is currently gpt-4; backend robustly parses non-JSON. If you want strict JSON mode, we can switch to models that support response_format json_object.
- Optional lint/validation
  - Do you want gdtoolkit (gdlint) integrated for post-write GDScript validation?
- Scope of writable paths
  - Current server confines to the project root, but allows any res:// path. We can restrict to res://scripts and res://scenes if desired.
- Sidebar reimplementation in C++
  - Present plugin is GDScript-based. We can replace it with a C++ GDExtension EditorPlugin; outline is ready when you want to proceed.
- Text server GDExtension errors
  - These are noisy but unrelated to generation. OK to disable or remove references if they appear in settings?
