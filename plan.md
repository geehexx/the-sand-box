# Code Quality & Documentation Audit Report

This report provides a comprehensive analysis of the codebase, offering actionable recommendations for cleanup, consolidation, documentation, and process improvement.

## 1. Code Cleanup & Consolidation

### 1.1. Redundant Matter.js Initialization

**Observation:**
Both `main.js` and `simulation.js` contain code to create and initialize the Matter.js `Engine`, `World`, `Render`, and `Runner`. This leads to code duplication and confusion about which instance is the primary source of truth for the application.

**Recommendation:**
Consolidate all Matter.js setup logic within `simulation.js`. This module should be responsible for creating, configuring, and exporting a single instance of the engine, world, and other core components. `main.js` should then import these instances instead of creating its own.

**Example (Consolidated `simulation.js`):**
```javascript
// simulation.js
import { Engine, Render, Runner, World } from 'matter-js';

const engine = Engine.create();
const world = engine.world;
let render;
let runner;

export function initSimulation(container) {
    render = Render.create({
        element: container,
        engine: engine,
        // ... options
    });
    runner = Runner.create();
    Render.run(render);
    Runner.run(runner, engine);
}

export { engine, world, render, runner };```

### 1.2. Duplicate Page Visibility Logic

**Observation:**
As noted in `AGENTS.md`, both `main.js` (via `utils.js`) and `simulation.js` implement `visibilitychange` event listeners to pause and resume the simulation. This is redundant and could lead to conflicting behavior.

**Recommendation:**
Remove the event listener from `simulation.js` and rely on the single implementation initialized in `main.js`. Centralizing this logic ensures a single, predictable behavior for handling page visibility.

### 1.3. Decouple UI from Simulation Logic

**Observation:**
There is tight coupling between `ui.js` and `simulation.js`. Specifically, `ui.js` directly accesses internal simulation state, such as `engine.pairs.list` for rendering force chains. This makes both modules harder to maintain and test independently.

**Recommendation:**
Refactor the interaction to use the existing `EventEmitter`. The simulation should be responsible for its own state and should emit events with the data the UI needs to render. The UI then becomes a passive listener and renderer of that data.

**Example (Emitting events from simulation):**
```javascript
// simulation.js (or main.js orchestrator)
Events.on(engine, 'afterUpdate', () => {
    const forceChainData = calculateForceChains(engine.pairs.list);
    eventEmitter.emit('simulation:forceChainsUpdated', forceChainData);
});
```

**Example (Listening in UI):**```javascript
// ui.js
eventEmitter.on('simulation:forceChainsUpdated', (data) => {
    renderForceChains(data);
});
```

### 1.4. Encapsulate Mouse Tools

**Observation:**
The logic for the "draw walls" and "liquefaction" mouse tools resides directly in `main.js`, mixing high-level application setup with specific tool implementation details. This pollutes the global scope with variables like `startPoint`, `drawing`, and `vibrator`.

**Recommendation:**
Create a new module, `mouseTools.js`, to encapsulate all logic related to custom mouse interactions. This module would initialize the event listeners and manage the state for drawing, vibrating, etc., exposing only a function to set the current tool.

### 1.5. Make Challenges Environment-Independent

**Observation:**
Challenge logic, such as in `challenges/arch.js`, contains hardcoded values that depend on the container's dimensions (e.g., `container.clientWidth`, `container.clientHeight`). This makes the challenges brittle and difficult to test in isolation.

**Recommendation:**
Modify the `setup` and `checkWinCondition` functions in challenges to accept the container dimensions or relevant boundary information as parameters. The `ChallengeManager` or `main.js` would be responsible for passing these values when a challenge is loaded.

**Example (Refactored Challenge):**
```javascript
// challenges/arch.js
export const archChallenge = {
    // ... name, description
    setup: (world, dimensions) => {
        const baseA = Bodies.rectangle(dimensions.width / 2 - 100, dimensions.height - 50, 40, 100, { isStatic: true });
        // ...
    },
    checkWinCondition: (world, dimensions) => {
        // ...
        if (loadBody && loadBody.position.y < (dimensions.height - 350)) {
            // ...
        }
    }
};

## 2. Comprehensive Documentation Strategy

A robust documentation strategy is essential for long-term maintainability and onboarding new developers. The following plan establishes a clear standard, recommends tools, and outlines a process for documenting the codebase.

### 2.1. Documentation Standard: JSDoc

**Recommendation:**
Adopt **JSDoc** as the official standard for in-code documentation. It is a widely recognized and well-supported standard for JavaScript that allows for the generation of professional-quality API documentation directly from the source code.

**Key Conventions to Enforce:**
*   **File Overviews:** Every file should begin with a block comment describing its purpose and its role within the application.
*   **Function Documentation:** All functions, especially exported ones, must have a JSDoc block detailing their purpose, parameters, and return values.
*   **Complex Logic:** Inline comments should be used to explain complex algorithms, business logic, or workarounds.

**Example (JSDoc in `simulation.js`):**
```javascript
/**
 * @file Manages the Matter.js physics simulation, including the engine, world, and static environment.
 * @author Your Name <you@example.com>
 */

import { Engine, World, Bodies } from 'matter-js';

/**
 * Initializes the static environment for the simulation, including ground and walls.
 * @param {object} world - The Matter.js world object to add bodies to.
 * @param {object} dimensions - The dimensions of the simulation container.
 * @param {number} dimensions.width - The width of the container.
 * @param {number} dimensions.height - The height of the container.
 */
export function setupStaticEnvironment(world, dimensions) {
  // ... implementation
}
```

### 2.2. Automation Tool: JSDoc CLI

**Recommendation:**
Use the official `jsdoc` command-line tool to automatically generate a static HTML documentation website from the in-code comments. This provides a browsable, professional-looking reference for the entire codebase.

**Implementation Steps:**
1.  **Install:** Add `jsdoc` as a dev dependency to the project: `npm install --save-dev jsdoc`
2.  **Configure:** Create a `jsdoc.json` configuration file to specify the source files, documentation destination, and a template.
3.  **Script:** Add a script to `package.json` to run the generation: `"docs": "jsdoc -c jsdoc.json"`

### 2.3. README.md Enhancement

**Recommendation:**
Expand the root `README.md` to serve as a central hub for project information. It should be the first place a new developer looks to understand the project.

**Proposed `README.md` Structure:**
*   **Project Title & Description:** A brief, clear overview of what the application is.
*   **Getting Started:**
    *   Prerequisites (e.g., a modern web browser).
    *   Installation (if any steps are needed beyond cloning).
    *   Running the Application (current instructions are good).
*   **Project Architecture:**
    *   A high-level overview of the core modules (`main.js`, `simulation.js`, `ui.js`, etc.) and their responsibilities.
    *   Include a Mermaid.js diagram to visualize the module relationships.
*   **"Roo Rules":** A dedicated section explaining what the "Roo Rules" are and linking to their detailed documentation (see Section 3).
*   **Documentation:** A link to the generated JSDoc API documentation.
*   **Contributing:** Guidelines for how to contribute to the project.

### 2.4. Phased Documentation Rollout Plan

Documenting an entire codebase can be daunting. A phased approach makes it manageable.

*   **Phase 1 (Immediate):**
    *   Document all exported functions and modules. This provides immediate value by clarifying the public API of each component.
    *   Update the `README.md` with the new structure.
*   **Phase 2 (Ongoing):**
    *   Document all new code as it is written. Enforce this as part of the code review process.
    *   Begin documenting complex, non-exported functions within each module, starting with `simulation.js` and `main.js`.
*   **Phase 3 (Backlog):**
    *   Create a backlog of older, less critical files to be documented over time. Prioritize files that are changed frequently.

## 3. "Roo Rules" Management Plan

"Roo Rules" are the internal conventions and architectural patterns that define how this project is built. Formalizing these rules is crucial for consistency, quality, and maintainability. This plan outlines a strategy for managing them effectively.

### 3.1. Formal Definition of "Roo Rules"

Based on the `AGENTS.md` file and codebase analysis, "Roo Rules" are a collection of:
*   **Architectural Patterns:** High-level decisions on how modules interact (e.g., the `UI-Simulation Coupling`).
*   **Project-Specific Patterns:** Unique implementation details core to the application's functionality (e.g., `Jansen Effect Sensors`, `Removable Bodies`).
*   **Code Style Conventions:** Guidelines for formatting and naming (e.g., `camelCase` variables, ES Module usage).
*   **Best Practices:** Implicit standards that should be made explicit (e.g., "prefer events over direct state access").

### 3.2. Centralized Documentation

**Recommendation:**
Create a dedicated directory, `/docs/roo-rules/`, to store the detailed documentation for each rule. The current `AGENTS.md` file should be moved and transformed into the central hub for these rules, acting as a table of contents.

**Proposed Structure:**
*   `/docs/roo-rules/README.md`: (Formerly `AGENTS.md`) An overview of the rules, categorized and with links to detailed explanations.
*   `/docs/roo-rules/architectural-patterns.md`: Detailed documentation for high-level patterns like UI-simulation interaction.
*   `/docs/roo-rules/project-specific-patterns.md`: Explanations of unique patterns like the Jansen Effect sensors.
*   `/docs/roo-rules/code-style.md`: A comprehensive guide to code style, potentially linking to a formal ESLint configuration.

### 3.3. Maintenance and Update Process

**Recommendation:**
Establish a clear process for proposing, discussing, and updating the "Roo Rules."

*   **Proposal:** Any team member can propose a new rule or a change to an existing one by creating a "Roo Rule Proposal" issue on the project's issue tracker.
*   **Discussion:** The proposal is discussed in the issue, allowing the team to weigh the pros and cons.
*   **Decision:** A designated lead (e.g., the project architect) makes the final decision.
*   **Implementation:** If approved, the rule is documented, and a pull request is created to update the `/docs/roo-rules/` documentation.

### 3.4. Enforcement and Consistency

**Recommendation:**
Automate the enforcement of "Roo Rules" wherever possible and use code reviews to ensure adherence to non-automatable rules.

*   **Automated Enforcement:**
    *   **Linter:** Use a linter like **ESLint** to enforce code style rules (variable naming, formatting, etc.). A shared configuration file (`.eslintrc.json`) should be committed to the repository.
    *   **Pre-commit Hooks:** Use a tool like **Husky** to run the linter and any other checks before a commit is created, providing immediate feedback to the developer.
*   **Manual Enforcement:**
    *   **Code Reviews:** The documented "Roo Rules" should be a checklist item in all pull request templates. Reviewers are responsible for ensuring that the submitted code adheres to the architectural and project-specific patterns.

## 4. Spec-Kit Implementation Roadmap

Integrating `spec-kit` will bring a structured, specification-driven approach to development. This roadmap outlines a phased rollout to ensure a smooth transition.

### 4.1. Phase 1: Foundation and Training (Sprint 1)

*   **Goal:** Familiarize the team with `spec-kit` and create the foundational structure.
*   **Actions:**
    1.  **Team Workshop:** Hold a workshop to review the `spec-kit` documentation and discuss how it will be adapted to the project's workflow.
    2.  **Create `/specs` Directory:** Initialize the `/specs` directory in the repository, as recommended by the `spec-kit` methodology.
    3.  **Develop a Template:** Create a standardized template for new specifications. This should include sections for the problem statement, goals, non-goals, and technical design.

### 4.2. Phase 2: Pilot Project (Sprints 2-3)

*   **Goal:** Apply `spec-kit` to a single, well-defined new feature or challenge.
*   **Actions:**
    1.  **Select a Pilot:** Choose a moderately complex new feature, such as a "Conveyor Belt Challenge," to be the first to use the `spec-kit` process.
    2.  **Write the Spec:** The feature lead writes the first specification document, following the new template. This spec is reviewed and approved before any code is written.
    3.  **Implementation:** The feature is developed, with the spec serving as the source of truth.
    4.  **Retrospective:** At the end of the pilot, the team holds a retrospective to discuss what worked well and what could be improved in the process.

### 4.3. Phase 3: Full Integration (Sprint 4 onwards)

*   **Goal:** Make `spec-kit` the standard process for all new features and significant changes.
*   **Actions:**
    1.  **Update Process Documentation:** Formally update the team's development process documentation to require a `spec-kit` for all new features.
    2.  **Ongoing Refinement:** Continuously refine the spec template and review process based on feedback from the team.

### 4.4. Potential Challenges & Mitigations

*   **Challenge:** The initial overhead of writing a spec might feel like it's slowing down development.
    *   **Mitigation:** Emphasize that the time spent on a spec saves time in the long run by reducing rework and clarifying requirements upfront. Start with smaller, less formal specs for minor features.
*   **Challenge:** Ensuring specs are kept up-to-date with the implementation.
    *   **Mitigation:** The spec should be considered a living document during development, but once a feature is "done," the spec is "done" as well. Future changes require a new, smaller spec that links back to the original.

### 4.5. Concrete Example: "Conveyor Belt Challenge" Spec

**File:** `/specs/2023-10-26-conveyor-belt-challenge.md`

```markdown
# Spec: Conveyor Belt Challenge

**Author:** [Your Name]
**Status:** In Progress

## 1. Problem

Users need a new challenge that teaches them about friction and momentum in a dynamic way. The current challenges are mostly static.

## 2. Goals

*   Create a new challenge where users must transport particles from one point to another using a moving conveyor belt.
*   The conveyor belt's speed and friction should be configurable.
*   The challenge should have a clear win condition (e.g., "transport 20 particles in 30 seconds").

## 3. Non-Goals

*   This challenge will not involve user-drawable elements.
*   The conveyor belt will be a single, straight line; no complex paths.

## 4. Technical Design

*   A new file, `/challenges/conveyor.js`, will be created.
*   The conveyor belt will be a long, thin Matter.js static body.
*   Its movement will be implemented by using `Body.setVelocity()` in the `engine.beforeUpdate` event.
*   The `setup` function will accept parameters for `speed` and `friction` to allow for different difficulty levels.
```