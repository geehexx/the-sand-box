# The-Sand-Box: Technical Plan

This document outlines the technical specifications for implementing "The-Sand-Box," a 2D web-based granular physics simulation. The project will be developed by the AI agent `Roo code` following the specs defined below.

---

## Epic 1: Core Simulation Engine (MVP)

*Objective: Establish the foundational physics environment.*

### Specs

**spec_id:** `CORE-01`
**title:** Engine and Renderer Setup
**description:** Initialize the Matter.js physics engine and a canvas renderer.
**user_story:** As a developer, I want to set up the basic Matter.js world so that I have a foundation to build the simulation upon.
**acceptance_criteria:**
- [ ] An HTML file `index.html` is created.
- [ ] The `Matter.js` library is included in the project.
- [ ] A Matter.js Engine is created and running.
- [ ] A Matter.js Renderer is created, attached to an HTML `<canvas>` element.
- [ ] The canvas is visible on the page with a distinct background color.
**roo_implementation_notes:**
- Use `Matter.Engine.create()` to initialize the physics engine.
- Use `Matter.Render.create()` to set up the renderer. Point it to a `<canvas>` element in `index.html`.
- Use `Matter.Runner.run(engine)` to start the simulation loop.

---

**spec_id:** `CORE-02`
**title:** Static Container Environment
**description:** Create static walls and a floor to contain the simulation particles.
**user_story:** As a user, I want to see a bounded area (a box) so that the sand particles don't fall off the screen.
**acceptance_criteria:**
- [ ] A static, immovable floor body is present at the bottom of the canvas.
- [ ] Two static, immovable wall bodies are present on the left and right sides of the canvas.
- [ ] The bodies are correctly positioned to form a container.
- [ ] Particles should collide with and be contained by these bodies.
**roo_implementation_notes:**
- Use `Matter.Bodies.rectangle(x, y, width, height, { isStatic: true })` for the walls and floor.
- Add the created bodies to the world using `Matter.World.add(engine.world, [bodies])`.
- Ensure the walls extend the full height of the canvas to prevent particles from escaping.

---

**spec_id:** `CORE-03`
**title:** Dynamic Grain Particle System
**description:** Implement a system to continuously generate and add sand-like particles to the simulation.
**user_story:** As a user, I want to see sand particles being added to the container so I can observe their behavior.
**acceptance_criteria:**
- [ ] Small, circular bodies (representing sand grains) are created.
- [ ] These particles are added to the world at a regular interval from the top of the container.
- [ ] The particles fall and interact with the container walls and each other.
- [ ] The particles have physics properties (mass, friction, restitution) that make them behave like sand.
**roo_implementation_notes:**
- Use `Matter.Bodies.circle(x, y, radius, [options])` to create the grain particles.
- Use `setInterval` or the `Matter.Events.on(engine, 'beforeUpdate', callback)` hook to add new particles over time.
- Position new particles randomly along the x-axis at the top of the container.
- Experiment with `friction`, `restitution`, and `density` options to achieve a sand-like feel.

---

## Epic 2: Interactive Controls & Visualization

*Objective: Introduce user interactivity and make the underlying physics visible.*

### Specs

**spec_id:** `UI-01`
**title:** UI Wireframe & Layout
**description:** Define the visual layout of the simulation interface, including the canvas and control panel.
**user_story:** As a user, I want a clear and organized layout so I can easily understand and interact with the simulation controls and the visualizer.
**acceptance_criteria:**
- [ ] The main view is split into a simulation canvas and a control panel area.
- [ ] The control panel has designated sections for simulation controls, visualization toggles, and information displays.
- [ ] The layout is responsive and functional on standard desktop screen sizes.
**roo_implementation_notes:**
- Create a simple HTML structure in `index.html`.
- Use CSS for styling and layout (e.g., Flexbox or Grid).
- The wireframe should be implemented as described below:

| Component | Placement | Description |
|---|---|---|
| **Header** | Top | Title: "The-Sand-Box" |
| **Main Content** | Below Header | Two-column layout |
| **Column 1 (Canvas)** | Left (80% width) | The Matter.js simulation canvas. |
| **Column 2 (Control Panel)**| Right (20% width)| Contains all UI controls. |
| **- Sim Controls** | Top of Panel | Sliders for Gravity, Friction. Buttons for Play/Pause, Reset. |
| **- Visualization** | Middle of Panel | Checkboxes/toggles for Force Chains, Jansen Graph. |
| **- Mouse Tools** | Bottom of Panel | Radio buttons for Drag Bodies, Add Walls. |

---

**spec_id:** `UI-02`
**title:** UI Control Panel Implementation
**description:** Implement functional UI controls for modifying simulation parameters.
**user_story:** As a user, I want to adjust simulation parameters like gravity and friction, and be able to play, pause, and reset the simulation.
**acceptance_criteria:**
- [ ] A slider control for `gravity.y` is implemented and functional.
- [ ] A slider control for particle `friction` is implemented and functional.
- [ ] A "Play/Pause" button toggles the simulation's running state.
- [ ] A "Reset" button clears all particles and resets the simulation to its initial state.
**roo_implementation_notes:**
- Add HTML input elements (`<input type="range">`, `<button>`) to the control panel.
- Add event listeners to these elements.
- For gravity, modify `engine.world.gravity.y`.
- For friction, you may need to iterate through existing bodies or set a default for new ones.
- For Play/Pause, use `Matter.Runner.stop(runner)` and `Matter.Runner.start(runner)`.
- For Reset, use `Matter.World.clear(engine.world, true)` to remove all bodies, and then re-add the static container.

---

**spec_id:** `VIZ-01`
**title:** Real-time Force Chain Visualization
**description:** Visualize the internal forces between particles to show force chains.
**user_story:** As a user, I want to see the force chains within the sand pile so I can understand how forces are distributed.
**acceptance_criteria:**
- [ ] When enabled, lines are drawn between particles that are in contact.
- [ ] The color and/or thickness of the lines correspond to the magnitude of the contact force.
- [ ] The visualization can be toggled on and off via a UI control.
- [ ] The visualization updates in real-time with the simulation.
**roo_implementation_notes:**
- Use the `Matter.Events.on(engine, 'afterUpdate', callback)` event to draw on the canvas.
- Access collision information from `engine.pairs.list`.
- For each active contact (`pair.activeContacts`), calculate the force magnitude. `pair.collision.depth` can be a proxy for force.
- Draw lines on the canvas using the native Canvas API (`ctx.beginPath()`, `ctx.moveTo()`, `ctx.lineTo()`, `ctx.stroke()`).
- The line style should be proportional to the force.

---

**spec_id:** `VIZ-02`
**title:** Jansen Effect Pressure Graph
**description:** Display a graph showing how pressure changes with depth in the container.
**user_story:** As a user, I want to see a graph of pressure vs. depth to understand the Jansen Effect, where pressure saturates after a certain depth.
**acceptance_criteria:**
- [ ] A separate area on the UI (or an overlay on the canvas) displays a 2D graph.
- [ ] The x-axis represents pressure and the y-axis represents depth.
- [ ] The graph updates in real-time based on forces exerted on the container walls.
- [ ] The graph clearly shows pressure increasing and then leveling off with depth.
**roo_implementation_notes:**
- To measure pressure, you can replace the static side walls with a series of short, static sensor segments.
- Use `Matter.Events.on(engine, 'collisionStart', callback)` and `Matter.Events.on(engine, 'collisionActive', callback)` to detect collisions between particles and these sensors.
- Sum the collision forces (`pair.collision.depth` or similar metric) for each sensor segment to get a pressure reading at that depth.
- Plot these values on a separate `<canvas>` element or draw them directly onto the main renderer canvas.

---

**spec_id:** `UI-03`
**title:** Interactive Mouse Tools
**description:** Allow the user to interact with the simulation using the mouse.
**user_story:** As a user, I want to use my mouse to drag particles around and draw new walls to directly influence the simulation.
**acceptance_criteria:**
- [ ] The user can click and drag dynamic bodies (sand particles) with the mouse.
- [ ] The user can switch to a "draw wall" mode.
- [ ] In "draw wall" mode, the user can click and drag to create new static rectangular bodies.
- [ ] A UI control allows switching between "drag" and "draw" modes.
**roo_implementation_notes:**
- Use `Matter.MouseConstraint` to enable mouse interaction. Create it with `Matter.MouseConstraint.create(engine, { mouse: Matter.Mouse.create(render.canvas) })`.
- Add the mouse constraint to the world.
- For the "draw wall" mode, you'll need to implement custom logic.
- Listen for `mousedown`, `mousemove`, and `mouseup` events on the canvas.
- On `mousedown`, store the start point. On `mousemove`, draw a preview rectangle. On `mouseup`, create a new static `Matter.Bodies.rectangle` using the start and end points and add it to the world.

---

## Epic 3: Advanced Physics & Gamification

*Objective: Add advanced features and turn the simulation into an engaging experience.*

### Specs

**spec_id:** `PHYS-01`
**title:** Liquefaction Tool ("Vibrator")
**description:** Implement a tool that applies a vibration to a region, causing liquefaction.
**user_story:** As a user, I want to be able to "shake" a portion of the sand to observe liquefaction, where the granular material behaves like a liquid.
**acceptance_criteria:**
- [ ] A "Vibrator" tool can be activated from the UI.
- [ ] When the user clicks on the canvas with the tool active, a defined area starts oscillating.
- [ ] The oscillation should be strong enough to reduce inter-particle friction and cause liquefaction.
- [ ] Particles within the vibrated area should flow more freely, and objects on top should sink.
**roo_implementation_notes:**
- Create a static body (the "vibrator plate") that is not added to the world initially.
- When the user clicks, place this body at the mouse location.
- Use the `beforeUpdate` event to apply a sinusoidal force or directly manipulate the body's position/velocity (`Matter.Body.setVelocity`, `Matter.Body.setPosition`) to create an oscillation.
- This will transfer energy to nearby particles, simulating the liquefaction effect.

---

**spec_id:** `GAME-01`
**title:** Challenge Mode Framework
**description:** Create a system for loading and running predefined scenarios or challenges.
**user_story:** As a user, I want to try pre-built challenges (e.g., "support this weight" or "fill this container") to test my understanding of the physics.
**acceptance_criteria:**
- [ ] A dropdown menu in the UI allows selecting from a list of challenges.
- [ ] Selecting a challenge resets the simulation and loads a specific starting configuration of bodies.
- [ ] Each challenge has a clear objective (e.g., a message displayed on screen).
- [ ] There is a mechanism to detect if the challenge objective has been met.
**roo_implementation_notes:**
- Define challenge scenarios as JavaScript objects or functions. Each scenario object would contain an array of bodies to create and a goal condition function.
- When a challenge is selected, clear the world and then iterate through the scenario's body list, creating and adding each one.
- The goal condition function would be run on each `afterUpdate` event. It would check the state of the world (e.g., `is body X above line Y?`) and display a success message if the condition is met.

---

**spec_id:** `EDU-01`
**title:** Educational Tooltips/Overlays
**description:** Add informational tooltips or overlays that explain the physics concepts being demonstrated.
**user_story:** As a user, I want to see explanations of Force Chains, the Jansen Effect, and Liquefaction so I can learn from the simulation.
**acceptance_criteria:**
- [ ] A button or hover-icon is available for each key concept (Force Chains, Jansen Effect, Liquefaction).
- [ ] Activating the control displays a non-intrusive overlay or tooltip with a concise explanation.
- [ ] The text clearly and simply explains the concept and how to observe it in the simulation.
- [ ] The overlays can be easily dismissed by the user.
**roo_implementation_notes:**
- Create hidden `<div>` elements in the HTML for each tooltip.
- Use CSS to style them as overlays.
- Add buttons to the UI.
- Use JavaScript event listeners on the buttons to toggle the visibility of the corresponding tooltip `<div>`.