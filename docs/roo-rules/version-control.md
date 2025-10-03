# Version Control Best Practices

This document outlines best practices for using Git within the project, focusing on maintaining a clean and accurate version history.

## Using `git mv` for File Renames and Moves

### Rule
Always use the `git mv` command when renaming or moving files and directories within the repository.

### Rationale
Using the standard system `mv` command (e.g., `mv old_file.js new_file.js`) followed by `git add` and `git rm` causes Git to interpret the action as a deletion of the old file and an addition of a new, unrelated file. This breaks the file's history, making it harder to track changes over time.

The `git mv` command, however, explicitly tells Git that a file has been moved or renamed. This allows Git to preserve the file's history, making `git log`, `git blame`, and other history-tracking commands more effective.

### Usage Example

**Incorrect (Avoid this):**
```bash
mv old-filename.js new-filename.js
git rm old-filename.js
git add new-filename.js
git commit -m "Refactor: Renamed old-filename.js to new-filename.js"
```

**Correct (Always use this):**
```bash
git mv old-filename.js new-filename.js
git commit -m "Refactor: Renamed old-filename.js to new-filename.js"