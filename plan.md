# Code Quality & Documentation Audit Report

This report provides a comprehensive analysis of the codebase, offering actionable recommendations for cleanup, consolidation, documentation, and process improvement.

## 1. Code Cleanup & Consolidation

### 1.1. Redundant Matter.js Initialization
**Status:** Completed. All Matter.js setup logic is consolidated within `simulation.js`.

### 1.2. Duplicate Page Visibility Logic
**Status:** Completed. The `visibilitychange` event listener has been removed from `simulation.js` and centralized in `main.js` via `utils.js`.

### 1.3. Decouple UI from Simulation Logic
**Status:** Completed. The interaction between `ui.js` and `simulation.js` has been refactored to use `EventEmitter`, reducing tight coupling.

### 1.4. Encapsulate Mouse Tools
**Status:** Completed. All logic related to custom mouse interactions has been moved into `mouseTools.js`.

### 1.5. Make Challenges Environment-Independent
**Status:** Completed. The `setup` and `checkWinCondition` functions in challenges now accept container dimensions as parameters, making them environment-independent.

## 2. Comprehensive Documentation Strategy

A robust documentation strategy is essential for long-term maintainability and onboarding new developers. The following plan establishes a clear standard, recommends tools, and outlines a process for documenting the codebase.

### 2.1. Documentation Standard: JSDoc
**Status:** Completed. JSDoc has been adopted as the official standard for in-code documentation.

### 2.2. Automation Tool: JSDoc CLI
**Status:** Completed. The `jsdoc` command-line tool has been installed, configured with `jsdoc.json`, and a `docs` script has been added to `package.json`.

### 2.3. README.md Enhancement
**Status:** Completed. The root `README.md` has been expanded with the proposed structure, including a Mermaid.js diagram.

### 2.4. Phased Documentation Rollout Plan

Documenting an entire codebase can be daunting. A phased approach makes it manageable.

*   **Phase 1 (Immediate):**
    *   Document all exported functions and modules. This provides immediate value by clarifying the public API of each component.
    *   Update the `README.md` with the new structure.
    **Status:** Completed.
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
**Status:** Completed. A dedicated directory, `/docs/roo-rules/`, has been created, and `AGENTS.md` has been moved and transformed into `/docs/roo-rules/README.md`.

### 3.3. Maintenance and Update Process

**Recommendation:**
Establish a clear process for proposing, discussing, and updating the "Roo Rules."

*   **Proposal:** Any team member can propose a new rule or a change to an existing one by creating a "Roo Rule Proposal" issue on the project's issue tracker.
*   **Discussion:** The proposal is discussed in the issue, allowing the team to weigh the pros and cons.
*   **Decision:** A designated lead (e.g., the project architect) makes the final decision.
*   **Implementation:** If approved, the rule is documented, and a pull request is created to update the `/docs/roo-rules/` documentation.

### 3.4. Enforcement and Consistency
**Status:** Completed. ESLint and Husky have been set up for automated code style enforcement.

## 4. Spec-Kit Implementation Roadmap

Integrating `spec-kit` will bring a structured, specification-driven approach to development. This roadmap outlines a phased rollout to ensure a smooth transition.

### 4.1. Phase 1: Foundation and Training (Sprint 1)
**Status:** Completed. The `/specs` directory has been created, and a standardized template (`TEMPLATE.md`) for new specifications has been developed.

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