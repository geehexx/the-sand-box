### PHASE 1: FOUNDATION AND REFACTORING

1.  **Project Setup & Version Control:**
    *   Initialize a Git repository to track all code changes.
    *   Create a `main` branch as the primary line of development.
    *   Commit the existing codebase to the `main` branch as the initial commit.

2.  **Code Refactoring & Consolidation:**
    *   **Task:** Consolidate the duplicated `visibilitychange` event listeners from `main.js` and `simulation.js` into a single, shared module to improve code maintainability.
    *   **Action:** Create a new branch `refactor/visibility-logic`.
    *   Implement the consolidated logic in the new branch.
    *   Merge `refactor/visibility-logic` into `main` after review.

3.  **UI & Simulation Decoupling:**
    *   **Task:** Reduce the tight coupling between `ui.js` and `simulation.js` by introducing a more formal API or event-driven communication layer.
    *   **Action:** Create a new branch `feature/decouple-ui-simulation`.
    *   Implement the necessary changes to decouple the UI and simulation.
    *   Merge `feature/decouple-ui-simulation` into `main`.

### PHASE 2: CORE FEATURE ENHANCEMENT

4.  **Jansen Effect Visualization Improvement:**
    *   **Task:** Enhance the Jansen Effect visualization by providing more detailed and interactive graphing options in `ui.js`.
    *   **Action:** Create a branch `feature/jansen-effect-enhancements`.
    *   Implement the new visualization features.
    *   Merge `feature/jansen-effect-enhancements` into `main`.

5.  **Challenge System Refinement:**
    *   **Task:** Refactor the challenge system to allow for dynamic loading of challenges from the `challenges/` directory, rather than requiring manual registration.
    *   **Action:** Create a branch `feature/dynamic-challenge-loading`.
    *   Implement the dynamic loading mechanism.
    *   Merge `feature/dynamic-challenge-loading` into `main`.

### PHASE 3: NEW FEATURE DEVELOPMENT

6.  **Custom Challenge Creation Mode:**
    *   **Task:** Design and implement a new "Custom Challenge Creation" mode that allows users to define their own challenges, including `setup`, `checkWinCondition`, and `calculateScore` logic.
    *   **Action:** Create a new branch `feature/custom-challenge-creation`.
    *   Develop the UI and logic for the custom challenge mode.
    *   Merge `feature/custom-challenge-creation` into `main`.

### PHASE 4: TESTING AND QUALITY ASSURANCE

7.  **Introduce a Basic Testing Framework:**
    *   **Task:** Integrate a lightweight testing framework (e.g., Jest or Mocha) to write unit tests for critical components, starting with the challenge win conditions.
    *   **Action:** Create a branch `feature/testing-framework`.
    *   Set up the testing framework and write initial tests.
    *   Merge `feature/testing-framework` into `main`.

8.  **Comprehensive Code Review:**
    *   Conduct a thorough review of all new and refactored code to ensure it meets quality standards and follows the project's code style.

### PHASE 5: DEPLOYMENT AND DOCUMENTATION

9.  **Deployment Preparation:**
    *   Create a simple deployment script or document the steps required to deploy the application (e.g., to a static hosting service).

10. **Documentation Update:**
    *   Update `AGENTS.md` and any other relevant documentation to reflect the new features, refactoring changes, and testing procedures.

11. **Final Handoff to Architect:**
    *   Package all project artifacts, including the final code, documentation, and this project plan, for a formal handoff to the Architect.