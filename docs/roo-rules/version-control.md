# Version Control Best Practices

This document outlines high-level best practices for using Git within the project to maintain a clean and accurate version history. For implementation-specific details on tool usage, see [Tool Usage Best Practices](tool-usage.md).

## Using `git mv` for File Renames and Moves

### Rule
Always use `git mv` when renaming or moving files to ensure that the file's history is preserved.

### Rationale
Using the standard system `mv` command breaks the file's history, as Git interprets it as a deletion and a separate addition. The `git mv` command, however, explicitly informs Git of the move, which keeps the history intact.

### Example
To correctly rename a file while preserving its history, use the following command:

```bash
git mv old-filename.js new-filename.js