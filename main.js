// main.js
// This file will be the entry point for the application.
// It will initialize the Matter.js engine, renderer, and runner,
// and then set up the main components of the simulation and UI.

import { Engine, Render, Runner, World, Bodies, Mouse, MouseConstraint, Events, Body } from 'matter-js';
import { setupStaticEnvironment, wallSensors } from './simulation.js';
import { setupUI, gravityInput, frictionInput, playPauseButton, resetButton, forceChainsCheckbox, jansenCheckbox, graphContainer, graphCanvas, graphCtx, toolRadios, loadChallengeButton, challengeSelect } from './ui.js';
import { challenges } from './ChallengeManager.js';
import { initSimulation, setupStaticEnvironment, getEngine, getWorld, getRender, getRunner, wallSensors } from './simulation.js';
import { setupUI, gravityInput, frictionInput, playPauseButton, resetButton, forceChainsCheckbox, jansenCheckbox, graphContainer, graphCanvas, graphCtx, toolRadios, loadChallengeButton, challengeSelect, challengePanel, challengeTitle, challengeObjective, challengeProgress, challengeResetButton, challengeExitButton, resultsOverlay, resultsRetryBtn, resultsMenuBtn } from './ui.js';

// CORE-01: Engine and Renderer Setup
let engine = Engine.create();
let world = engine.world;

const container = document.getElementById('simulation-container');

const render = Render.create({
    element: container,
    engine: engine,
    options: {
        width: container.clientWidth,
        height: container.clientHeight,
        wireframes: false,
        background: '#2c3e50'
    }
});

Render.run(render);
const runner = Runner.create();
Runner.run(runner, engine);

// CORE-01.1: Handle Page Visibility to Pause/Resume Simulation
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        Runner.stop(runner);
        console.log('Simulation paused due to tab being hidden.');
    } else {
        Runner.run(runner, engine);
        console.log('Simulation resumed due to tab being visible.');
    }
});
initSimulation(container);

// Initial setup of static environment
setupStaticEnvironment(world, container, wallSensors);
setupStaticEnvironment();

// CORE-03: Dynamic Grain Particle System
let currentFriction = 0.05;
let particleInterval = setInterval(() => {
    const x = Math.random() * container.clientWidth;
    const particle = Bodies.circle(x, -30, 5, {
        friction: currentFriction,
        restitution: 0.4,
        density: 0.1,
        isRemovable: true
    });
    World.add(world, particle);
}, 100);

// Setup UI controls and event listeners
setupUI(engine, runner, world, particleInterval, currentFriction, wallSensors);

// Initialize mouse controls
const mouse = Mouse.create(render.canvas);
const mouseConstraint = MouseConstraint.create(engine, {
    mouse: mouse,
    constraint: {
        stiffness: 0.2,
        render: {
            visible: false
        }
    }
});
World.add(world, mouseConstraint);

// Mouse tool selection
let currentTool = 'drag';
toolRadios.forEach(radio => {
    radio.addEventListener('change', () => {
        currentTool = radio.value;
        mouseConstraint.collisionFilter.mask = (currentTool === 'drag') ? 0xFFFFFFFF : 0x00000000;
    });
});

let startPoint = null;
let endPoint = null;
let drawing = false;
let vibrator = null;

Events.on(render.canvas, 'mousedown', (event) => {
    if (currentTool === 'draw') {
        startPoint = { x: event.offsetX, y: event.offsetY };
        drawing = true;
    } else if (currentTool === 'vibrate') {
        if (vibrator) {
            World.remove(world, vibrator);
        }
        vibrator = Bodies.rectangle(event.offsetX, event.offsetY, 100, 20, { isStatic: true });
        World.add(world, vibrator);
        
        // Remove vibrator after a few seconds
        setTimeout(() => {
            if (vibrator) {
                World.remove(world, vibrator);
                vibrator = null;
            }
        }, 5000);
    }
});

Events.on(render.canvas, 'mousemove', (event) => {
    if (!drawing) return;
    endPoint = { x: event.offsetX, y: event.offsetY };
});

Events.on(render.canvas, 'mouseup', (event) => {
    if (!drawing) return;
    drawing = false;
    if (startPoint && endPoint) {
        const width = Math.abs(endPoint.x - startPoint.x);
        const height = Math.abs(endPoint.y - startPoint.y);
        if (width > 5 && height > 5) { // Avoid creating tiny walls
            const newWall = Bodies.rectangle(
                (startPoint.x + endPoint.x) / 2,
                (startPoint.y + endPoint.y) / 2,
                width,
                height,
                { isStatic: true, isRemovable: true }
            );
            World.add(world, newWall);
        }
    }
    startPoint = null;
    endPoint = null;
});

Events.on(render, 'afterRender', () => {
    if (drawing && startPoint && endPoint) {
        const context = render.context;
        context.beginPath();
        context.rect(startPoint.x, startPoint.y, endPoint.x - startPoint.x, endPoint.y - startPoint.y);
        context.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        context.lineWidth = 1;
        context.stroke();
    }
});

// Add vibration logic to the engine's update loop
Events.on(engine, 'beforeUpdate', () => {
    if (vibrator) {
        // Oscillate the vibrator body
        const time = engine.timing.timestamp;
        const newY = vibrator.position.y + Math.sin(time * 0.1) * 0.5;
        Body.setPosition(vibrator, { x: vibrator.position.x, y: newY });
    }
});

// Challenge Mode
let activeChallenge = null;
import { challenges } from './ChallengeManager.js';

loadChallengeButton.addEventListener('click', () => {
    const selectedChallengeId = challengeSelect.value;
    if (challenges[selectedChallengeId]) {
        activeChallenge = challenges[selectedChallengeId];
        // First, reset the world
        resetButton.click();
        // Then, set up the challenge
        
        // Reset the world and set up the challenge
        World.clear(world, false); // Clear bodies and composites
        setupStaticEnvironment(); // Re-add ground, walls, etc.
        activeChallenge.setup(world, container);

        // Show challenge panel and update its content
        challengePanel.style.display = 'block';
        challengeTitle.textContent = activeChallenge.name;
        challengeObjective.textContent = activeChallenge.description;
        challengeProgress.textContent = "In Progress..."; // Initial state
    }
});

// Update challenge progress and check win condition
Events.on(engine, 'afterUpdate', () => {
    if (activeChallenge) {
        const result = activeChallenge.checkWinCondition(world);
        challengeProgress.textContent = result.message;

        if (result.win) {
            const score = activeChallenge.calculateScore(world);
            showResultsOverlay(`Challenge "${activeChallenge.name}" Complete!`, score, challengeSelect.value);
            activeChallenge = null; // End challenge
            challengePanel.style.display = 'none';
        }
    }
});

// Event listeners for challenge panel buttons
challengeResetButton.addEventListener('click', () => {
    if (activeChallenge) {
        resetButton.click();
        World.clear(world, false);
        setupStaticEnvironment();
        activeChallenge.setup(world, container);
        challengeProgress.textContent = "In Progress...";
        challengeProgress.textContent = "Challenge Restarted.";
    }
});

challengeExitButton.addEventListener('click', () => {
    activeChallenge = null;
    challengePanel.style.display = 'none';
    resetButton.click(); // Return to a clean simulation state
});

// Results overlay button handlers (defined in ui.js)
resultsRetryBtn.addEventListener('click', () => {
    resultsOverlay.style.display = 'none';
    if (activeChallenge) {
function showResultsOverlay(message, score, currentChallengeId) {
    resultsOverlay.style.display = 'flex';
    // This function needs to be fully implemented, likely in ui.js
    // For now, just showing the overlay.
    console.log(message, `Score: ${score}`);

    resultsRetryBtn.onclick = () => {
        resultsOverlay.style.display = 'none';
        loadChallengeButton.click(); // A simple way to reload the current challenge
    };

    resultsMenuBtn.onclick = () => {
        resultsOverlay.style.display = 'none';
        resetButton.click();
        activeChallenge.setup(world, container);
        challengePanel.style.display = 'block';
        challengeTitle.textContent = activeChallenge.name;
        challengeObjective.textContent = activeChallenge.description;
        challengeProgress.textContent = "In Progress...";
    }
});

resultsMenuBtn.addEventListener('click', () => {
    resultsOverlay.style.display = 'none';
    activeChallenge = null;
    resetButton.click();
});
    };
}