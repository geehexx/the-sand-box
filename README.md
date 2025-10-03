# Project Title & Description

A brief, clear overview of what the application is.

## Getting Started

### Prerequisites
* A modern web browser.

### Installation
No specific installation steps are needed beyond cloning the repository.

### Running the Application
To run the application, open `index.html` directly in a web browser.

## Project Architecture

A high-level overview of the core modules (`main.js`, `simulation.js`, `ui.js`, etc.) and their responsibilities.

```mermaid
graph TD
    index.html --> main.js
    main.js --> simulation.js
    main.js --> ui.js
    main.js --> mouseTools.js
    main.js --> ChallengeManager.js
    simulation.js --> EventEmitter.js
    ui.js --> EventEmitter.js
    ui.js --> ChallengeManager.js
    ui.js --> UserProgression.js
    ChallengeManager.js --> challenges/arch.js
    ChallengeManager.js --> challenges/funnel.js
    ChallengeManager.js --> challenges/stableArch.js
```

## "Roo Rules"

A dedicated section explaining what the "Roo Rules" are and linking to their detailed documentation (see Section 3 in plan.md).

## Documentation

A link to the generated JSDoc API documentation. (Will be generated in `docs/api/`)

## Contributing

Guidelines for how to contribute to the project.