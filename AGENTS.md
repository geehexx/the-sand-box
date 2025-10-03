# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Project Stack
- **Language:** JavaScript (ES Modules)
- **Physics Engine:** Matter.js

## Running the Application
- To run the application, open `index.html` directly in a web browser.

## Core Architecture Notes
- `main.js` is the primary entry point, initializing Matter.js and setting up core interactions.
- `simulation.js` manages the Matter.js world, engine, and static environment, including custom `wallSensors` for the Jansen Effect.
- `ui.js` handles all user interface logic, including controls, visualizations, and educational tooltips.
- Challenges are defined in `challenges/` and managed by `ChallengeManager.js`.

## Project-Specific Patterns
- **Jansen Effect Sensors:** Custom `wallSensors` arrays in `simulation.js` are used to calculate pressure for visualization in `ui.js`.
- **Removable Bodies:** Many dynamic bodies and user-drawn elements are marked with `isRemovable: true` for easy world clearing.
- **Custom Mouse Tools:** `main.js` implements "draw walls" and "liquefaction" tools, with the liquefaction tool creating a temporary oscillating static body.
- **Challenge Structure:** Challenges are objects with `setup`, `checkWinCondition`, and `calculateScore` methods, defining how they interact with the simulation.
- **UI-Simulation Coupling:** `ui.js` directly accesses and manipulates Matter.js components and simulation state via exported functions/variables from `simulation.js` and parameters passed during `setupUI`. This has been refactored to use `EventEmitter` for better decoupling.
- **Duplicated Visibility Logic:** Both `main.js` and `simulation.js` contain `document.addEventListener('visibilitychange')` for pausing/resuming the simulation. This has been consolidated into `simulation.js`.

## Code Style
- Uses ES Module imports/exports.
- Variable naming: `camelCase`.
- Constants: `UPPER_CASE` for global constants (e.g., `Math.PI`).

## Testing
- No dedicated testing framework. Challenge win conditions (`checkWinCondition` and `calculateScore` methods) serve as internal validation for challenge success.