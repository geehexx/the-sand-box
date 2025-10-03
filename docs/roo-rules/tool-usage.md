# Tool Usage Best Practices

This document outlines best practices for interacting with various tools, particularly MCP (Model Context Protocol) servers, to ensure efficiency and reliability.

## Git Tool Usage Strategy

### Rule
A hybrid approach should be used for Git operations, prioritizing simple MCP tools and falling back to direct command execution for complex or failing operations.

### Rationale
While MCP tools provide a structured way to interact with Git, they can sometimes have strict parameter requirements that lead to errors with more complex commands. To maintain a smooth and efficient workflow, this hybrid strategy balances the benefits of structured MCP calls with the reliability of direct command-line execution.

### Implementation

1.  **Prioritize Simple MCP Tools:**
    For straightforward, high-frequency operations, the `git` MCP tool should be the first choice. These tools are generally reliable and provide a clean, structured interface.

    **Preferred Tools:**
    - `git_add`
    - `git_commit`
    - `git_status`

2.  **Fallback to `execute_command`:**
    For more complex operations, or if an MCP tool fails unexpectedly, immediately fall back to using the `execute_command` tool to run the `git` command directly. This is a robust alternative that bypasses potential MCP parameter-handling issues.

    **When to Fallback:**
    - When using complex commands like `git log` with specific flags, or `git show`.
    - If any `git` MCP tool returns an `Invalid request parameters` error or fails for an unclear reason.
    - For operations not directly supported by the MCP tool, such as `git rm` or `git mv`.

### Example Workflow (Fallback Scenario)

**Initial Attempt (MCP Tool):**
```xml
<use_mcp_tool>
<server_name>git</server_name>
<tool_name>git_log</tool_name>
<arguments>
{
  "repo_path": ".",
  "max_count": 5
}
</arguments>
</use_mcp_tool>
```

**If the above fails, immediately switch to:**

**Fallback (`execute_command`):**
```xml
<execute_command>
<command>git log -n 5</command>
</execute_command>