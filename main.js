/**
 * @file This file is the entry point for the application.
 * It initializes the Matter.js engine, renderer, and runner,
 * and then sets up the main components of the simulation and UI.
 * @author Your Name <you@example.com>
 */

import { Bodies, World, Events } from 'matter-js';
import { initSimulation, setupStaticEnvironment, engine, world, render, runner } from './simulation.js';
import { setupUI, frictionInput, playPauseButton, resetButton, toolRadios, loadChallengeButton, challengeSelect, resultsOverlay, resultsRetryBtn, resultsMenuBtn, showResultsOverlay } from './ui.js';
import { challenges } from './ChallengeManager.js';
import { handleVisibilityChange } from './utils.js';
import { initMouseTools } from './mouseTools.js';
window.initSimulation = initSimulation;
import { eventEmitter } from './EventEmitter.js';

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('simulation-container');
    let activeChallenge = null; // Local activeChallenge state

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

    eventEmitter.on('challenge:started', (data) => {
        activeChallenge = data.challenge;
        resetButton.click(); // Reset the world
        World.clear(world, false); // Clear bodies and composites
        setupStaticEnvironment(); // Re-add ground, walls, etc.
        activeChallenge.setup(world, data.containerDimensions);
    });

    eventEmitter.on('challenge:ended', () => {
        activeChallenge = null;
        resetButton.click(); // Return to a clean simulation state
    });

    // Setup UI controls and event listeners
    const { challengePanel, challengeTitle, challengeObjective, challengeProgress, challengeResetButton, challengeExitButton } = setupUI(container);

    // Initialize mouse controls
    initMouseTools(container, toolRadios);

    // Challenge Mode

    // Update challenge progress and check win condition
    Events.on(engine, 'afterUpdate', () => {
        if (activeChallenge) {
            const result = activeChallenge.checkWinCondition(world, { width: container.clientWidth, height: container.clientHeight });
            eventEmitter.emit('challenge:progress', { message: result.message });

            if (result.win) {
                const score = activeChallenge.calculateScore(world, { width: container.clientWidth, height: container.clientHeight });
                eventEmitter.emit('challenge:completed', { 
                    message: `Challenge "${activeChallenge.name}" Complete!`, 
                    score: score, 
                    currentChallengeId: challengeSelect.value, 
                    nextChallengeId: activeChallenge.nextChallenge 
                });
            }
        }
    });
});