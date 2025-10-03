/**
 * @file This file is the entry point for the application.
 * It initializes the Matter.js engine, renderer, and runner,
 * and then sets up the main components of the simulation and UI.
 * @author Your Name <you@example.com>
 */

import { Bodies, World, Events } from 'matter-js';
import { initSimulation, setupStaticEnvironment, engine, world, render, runner } from './simulation.js';
import { setupUI, frictionInput, playPauseButton, resetButton, toolRadios, loadChallengeButton, challengeSelect, challengePanel, challengeTitle, challengeObjective, challengeProgress, challengeResetButton, challengeExitButton, resultsOverlay, resultsRetryBtn, resultsMenuBtn, showResultsOverlay } from './ui.js';
import { challenges } from './ChallengeManager.js';
import { handleVisibilityChange } from './utils.js';
import { initMouseTools } from './mouseTools.js';
import { eventEmitter } from './EventEmitter.js';

const container = document.getElementById('simulation-container');

// CORE-01: Engine and Renderer Setup
initSimulation(container);

// CORE-01.1: Handle Page Visibility to Pause/Resume Simulation
handleVisibilityChange(runner, engine); 

// Initial setup of static environment
setupStaticEnvironment();

// CORE-03: Dynamic Grain Particle System
let currentFriction = 0.05; // Default friction
let particleInterval;

/**
 * Starts the interval for continuously adding new particles to the simulation.
 */
function startParticleInterval() {
    particleInterval = setInterval(() => {
        const x = Math.random() * container.clientWidth;
        const particle = Bodies.circle(x, -30, 5, {
            friction: currentFriction,
            restitution: 0.4,
            density: 0.1,
            isRemovable: true
        });
        World.add(world, particle);
    }, 100);
}

startParticleInterval();

eventEmitter.on('ui:frictionChanged', (data) => {
    currentFriction = data.friction;
});

eventEmitter.on('ui:pauseSimulation', () => {
    clearInterval(particleInterval);
});

eventEmitter.on('ui:resumeSimulation', () => {
    startParticleInterval();
});

eventEmitter.on('ui:resetSimulation', () => {
    clearInterval(particleInterval);
    startParticleInterval();
});

// Setup UI controls and event listeners
setupUI();

// Initialize mouse controls
initMouseTools(container, toolRadios);

// Challenge Mode
let activeChallenge = null;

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
        activeChallenge.setup(world, { width: container.clientWidth, height: container.clientHeight });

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
        const result = activeChallenge.checkWinCondition(world, { width: container.clientWidth, height: container.clientHeight });
        challengeProgress.textContent = result.message;

        if (result.win) {
            const score = activeChallenge.calculateScore(world, { width: container.clientWidth, height: container.clientHeight });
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
        activeChallenge.setup(world, { width: container.clientWidth, height: container.clientHeight });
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
        // The logic for retrying a challenge should be handled in ui.js or ChallengeManager.js
        // For now, we'll just reload the current challenge.
        loadChallengeButton.click();
    }
});

resultsMenuBtn.addEventListener('click', () => {
    resultsOverlay.style.display = 'none';
    activeChallenge = null;
    resetButton.click(); // Return to a clean simulation state
});