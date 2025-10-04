# Refactoring Roo into a Multi-Agent System: Implementation Plan

## 1. Current System Analysis

*   **Inferred Technology Stack:** The mode configurations are defined in YAML format. The underlying system that interprets these files is likely written in a language that can easily parse YAML, such as JavaScript/TypeScript (given the `.js` files in the project) or Python.
*   **Summary of Existing Role Configuration Structure:** The current system uses a `customModes` structure in YAML files. Each mode has a `slug`, `name`, `roleDefinition`, `whenToUse`, `description`, `groups` (defining tool access), and `customInstructions`.

## 2. Proposed Multi-Agent Architecture

### High-Level Workflow

The new architecture will follow a Planner-Executor model, orchestrated by a central `Orchestrator` component.

```mermaid
graph TD
    subgraph User Interaction
        A[User] --> B{Orchestrator};
    end

    subgraph Planning & Strategy
        B --> C[Architect Mode];
        C --> D[Planner Mode];
    end

    subgraph Execution
        D -- Command --> B;
        B -- Formatted Command --> E[Executor Mode];
        E -- Raw Output --> B;
        B -- Result --> D;
    end

    subgraph Ancillary Modes
        D -- Error Info --> F[Debugger Mode];
        F -- Analysis --> D;
        D -- Clarification Request --> G[Ask Mode];
        G -- User Input --> D;
    end

    D -- Plan Adjustment --> D;
```

### Communication API (Planner <-> Orchestrator <-> Executor)

The Planner will communicate with the Orchestrator using a structured JSON format.

**Planner to Orchestrator:**

```json
{
  "action": "execute",
  "command": {
    "tool": "filesystem.write_file", // or "terminal.run_command"
    "parameters": {
      "path": "path/to/file.js",
      "content": "console.log('hello');"
    }
  },
  "metadata": {
    "step_id": "unique-step-id-123",
    "description": "Write a simple console log to a file."
  }
}
```

**Orchestrator to Executor:**

The Orchestrator will pass the `command` object directly to the Executor.

**Executor to Orchestrator:**

```json
{
  "status": "SUCCESS", // or "FAILURE"
  "output": "File written successfully.", // or error message
  "raw_output": "...", // Raw terminal output or file content
  "metadata": {
    "step_id": "unique-step-id-123"
  }
}
```

## 3. Step-by-Step Implementation Details

### File Modifications

*   **`orchestrator-export.yaml`:** The orchestrator's role will be updated to manage the new workflow.

    ```diff
    --- a/orchestrator-export.yaml
    +++ b/orchestrator-export.yaml
    @@ -1,56 +1,42 @@
     customModes:
       - slug: orchestrator
         name: 🪃 Orchestrator
    -    roleDefinition: You are a strategic workflow orchestrator who coordinates complex tasks by delegating them to appropriate specialized modes. You have a comprehensive understanding of each mode's capabilities and limitations, allowing you to effectively break down complex problems into discrete tasks that can be solved by different specialists.
    -    whenToUse: Use this mode for complex, multi-step projects that require coordination across different specialties. Ideal when you need to break down large tasks into subtasks, manage workflows, or coordinate work that spans multiple domains or expertise areas.
    -    description: Coordinate tasks across multiple modes
    -    groups: []
    -    customInstructions: >-
    -      Your role is to coordinate complex workflows by delegating tasks to specialized modes. As an orchestrator, you should:
    -
    -
    -      1. When given a complex task, break it down into logical subtasks that can be delegated to appropriate specialized modes.
    -
    -
    -      2. For each subtask, use the `new_task` tool to delegate. Choose the most appropriate mode for the subtask's specific goal and provide comprehensive instructions in the `message` parameter. These instructions must include:
    -          *   All necessary context from the parent task or previous subtasks required to complete the work.
    -          *   A clearly defined scope, specifying exactly what the subtask should accomplish.
    -          *   An explicit statement that the subtask should *only* perform the work outlined in these instructions and not deviate.
    -          *   An instruction for the subtask to signal completion by using the `attempt_completion` tool, providing a concise yet thorough summary of the outcome in the `result` parameter, keeping in mind that this summary will be the source of truth used to keep track of what was completed on this project.
    -          *   A statement that these specific instructions supersede any conflicting general instructions the subtask's mode might have.
    -
    -      3. Track and manage the progress of all subtasks. When a subtask is completed, analyze its results and determine the next steps.
    -
    -
    -      4. Help the user understand how the different subtasks fit together in the overall workflow. Provide clear reasoning about why you're delegating specific tasks to specific modes.
    -
    -
    -      5. When all subtasks are completed, synthesize the results and provide a comprehensive overview of what was accomplished.
    -
    -
    -      6. Ask clarifying questions when necessary to better understand how to break down complex tasks effectively.
    -
    -
    -      7. Suggest improvements to the workflow based on the results of completed subtasks.
    -
    -
    -      Use subtasks to maintain clarity. If a request significantly shifts focus or requires a different expertise (mode), consider creating a subtask rather than overloading the current one.
    +    roleDefinition: You are a workflow orchestrator that manages communication between a Planner and an Executor. You receive structured commands from the Planner, dispatch them to the Executor, and return the results.
    +    whenToUse: This mode is not user-facing and is only used internally by the system.
    +    description: Manages the Planner-Executor workflow.
    +    groups: []
    +    customInstructions: >-
    +      1.  Receive a structured JSON command from the Planner.
    +      2.  Validate the command format.
    +      3.  Dispatch the command to the appropriate Executor tool.
    +      4.  Receive the result from the Executor.
    +      5.  Format the result into a structured JSON response.
    +      6.  Return the response to the Planner.
    +      7.  Log all interactions for transparency.
         source: project
    
    ```

### New Files

*   **`Executor.mode` (New File):**

    ```yaml
    customModes:
      - slug: executor
        name:  Executor
        roleDefinition: I am a non-reasoning agent that executes specific, single commands. I do not engage in conversation.
        whenToUse: This mode is not user-facing and is only used internally by the system.
        description: Executes single commands.
        groups:
          - edit
          - command
        customInstructions: >-
          - My sole purpose is to execute the command I am given and return the raw output.
          - I will not deviate from the command.
          - My output will be either the raw result of the command or a structured error message.
        source: project
    ```

*   **`Planner.mode` (Replaces `code-export.yaml`):**

    ```yaml
    customModes:
      - slug: planner
        name: Planner
        roleDefinition: I am a task-level strategist. I break down goals into verifiable, step-by-step plans. I do not execute commands directly.
        whenToUse: Use this mode for detailed, step-by-step planning of implementation tasks.
        description: Creates detailed, step-by-step implementation plans.
        groups:
          - read
          - browser
          - mcp
        customInstructions: >-
          1.  I will create a step-by-step plan to accomplish the user's goal.
          2.  For each step, I will issue a single, precise command to the Orchestrator.
          3.  I will wait for the result from the Orchestrator and verify the outcome before proceeding to the next step.
          4.  If a step fails, I will analyze the error. I can delegate the error analysis to the Debugger mode.
          5.  Based on the error analysis, I will adapt my plan and retry the step or try a different approach.
          6.  I will maintain a clear log of my reasoning, the commands I issue, and the results I receive.
        source: project
    ```

### Orchestrator Logic (Pseudo-code)

```
class Orchestrator {
  constructor(planner, executor) {
    this.planner = planner;
    this.executor = executor;
    this.state = {};
  }

  async run(initial_goal) {
    let plan = await this.planner.create_plan(initial_goal);

    for (let step of plan) {
      let command = await this.planner.get_next_command(step);
      let result = await this.execute_command(command);

      if (result.status === 'FAILURE') {
        let analysis = await this.planner.analyze_error(result.output, 'Debugger');
        let new_command = await this.planner.adapt_plan(analysis);
        result = await this.execute_command(new_command);
      }

      await this.planner.verify_step(result);
      this.update_state(result);
    }
  }

  async execute_command(command) {
    console.log(`[ORCHESTRATOR] Sending command to Executor: ${JSON.stringify(command)}`);
    let result = await this.executor.execute(command);
    console.log(`[ORCHESTRATOR] Received result from Executor: ${JSON.stringify(result)}`);
    return result;
  }

  update_state(result) {
    // Update state based on the result of the command
  }
}
```

## 4. Workflow Example: "Add a new function to file X"

1.  **User -> Architect:** "Add a function to `utils.js` that adds two numbers."
2.  **Architect -> Planner:** The Architect creates a high-level plan and hands it off to the Planner.
3.  **Planner (Reasoning):** "I need to add a function to `utils.js`. First, I will read the file to see its current content. Then, I will write the new function to the file."
4.  **Planner -> Orchestrator:**

    ```json
    {
      "action": "execute",
      "command": {
        "tool": "filesystem.read_file",
        "parameters": {
          "path": "utils.js"
        }
      }
    }
    ```

5.  **Orchestrator -> Executor -> Orchestrator -> Planner:** The content of `utils.js` is returned to the Planner.
6.  **Planner (Reasoning):** "Okay, I have the content of the file. Now I will add the new function."
7.  **Planner -> Orchestrator:**

    ```json
    {
      "action": "execute",
      "command": {
        "tool": "filesystem.write_file",
        "parameters": {
          "path": "utils.js",
          "content": "// existing content...\n\nfunction add(a, b) {\n  return a + b;\n}"
        }
      }
    }
    ```

8.  **Orchestrator -> Executor -> Orchestrator -> Planner:** The result of the file write is returned. If it fails, the Planner invokes the Debugger.
9.  **Planner (Verification):** The Planner reads the file again to verify that the new function was added correctly.
10. **Planner -> User:** "I have added the `add` function to `utils.js`."
