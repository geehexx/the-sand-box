/**
 * @file This file handles all UI-related logic, including event listeners for controls,
 * tooltip management, and rendering of the Jansen Effect graph.
 * @author Your Name <you@example.com>
 */

import { World, Runner, Engine, Events, Mouse, MouseConstraint, Bodies, Body } from 'matter-js';
import { engine, getWorld, getRender, getRunner, setupStaticEnvironment } from './simulation.js';
import { challenges, getChallenges } from './ChallengeManager.js'; // Import challenges and getChallenges
import { userProgression } from './UserProgression.js';
import { eventEmitter } from './EventEmitter.js';

// UI Element References
export const gravityInput = document.getElementById('gravity-y');
export const frictionInput = document.getElementById('friction');
export const playPauseButton = document.getElementById('play-pause');
export const resetButton = document.getElementById('reset');
export const forceChainsCheckbox = document.getElementById('force-chains');
export const jansenCheckbox = document.getElementById('jansen-effect');
export const graphContainer = document.getElementById('pressure-graph-container');
export const graphCanvas = document.getElementById('pressure-graph');
export const graphCtx = graphCanvas.getContext('2d');
export const toolRadios = document.querySelectorAll('input[name="mouse-tool"]');
export const loadChallengeButton = document.getElementById('load-challenge');
export const challengeSelect = document.getElementById('challenge-select');

// Challenge UI elements
export const challengePanel = document.getElementById('challenge-panel');
export const challengeTitle = document.getElementById('challenge-title');
export const challengeObjective = document.getElementById('challenge-objective');
export const challengeProgress = document.getElementById('challenge-progress');
export const challengeResetButton = document.getElementById('challenge-reset');
export const challengeExitButton = document.getElementById('challenge-exit');

// Results overlay elements
export const resultsOverlay = document.getElementById('results-overlay');
export const resultsCloseBtn = document.getElementById('results-close-btn');
export const resultsMessage = document.getElementById('results-message');
export const starRating = document.getElementById('star-rating');
export const resultsScore = document.getElementById('results-score');
export const resultsRetryBtn = document.getElementById('results-retry-btn');
export const resultsNextBtn = document.getElementById('results-next-btn');
export const resultsMenuBtn = document.getElementById('results-menu-btn');
export const overallProgress = document.getElementById('overall-progress');

let isRunning = true;
let currentFriction = 0.05; // Default friction
let wallSensors = [];

/**
 * Sets up all UI controls and event listeners for interacting with the simulation.
 * This includes gravity, friction, play/pause, reset, force chain visualization,
 * Jansen Effect graph, and challenge-related UI.
 */
export function setupUI() {
    // Gravity control
    gravityInput.addEventListener('input', (event) => {
        eventEmitter.emit('ui:gravityChanged', { y: parseFloat(event.target.value) });
    });

    // Friction control (for new particles)
    frictionInput.addEventListener('input', (event) => {
        currentFriction = parseFloat(event.target.value);
        eventEmitter.emit('ui:frictionChanged', { friction: currentFriction });
    });

    // Play/Pause control
    playPauseButton.addEventListener('click', () => {
        isRunning = !isRunning;
        if (isRunning) {
            eventEmitter.emit('ui:resumeSimulation');
            playPauseButton.textContent = 'Pause';
        } else {
            eventEmitter.emit('ui:pauseSimulation');
            playPauseButton.textContent = 'Play';
        }
    });

    eventEmitter.on('simulation:paused', () => {
        isRunning = false;
        playPauseButton.textContent = 'Play';
    });

    eventEmitter.on('simulation:resumed', () => {
        isRunning = true;
        playPauseButton.textContent = 'Pause';
    });

    // Reset control
    resetButton.addEventListener('click', () => {
        eventEmitter.emit('ui:resetSimulation');
    });

    eventEmitter.on('simulation:staticEnvironmentReady', (data) => {
        wallSensors = data.wallSensors;
    });

    /**
     * Populates the challenge selection dropdown with available challenges.
     * Displays challenge status (completed, locked) and scores.
     */
    function populateChallengeSelect() {
        challengeSelect.innerHTML = '<option value="">-- Select a Challenge --</option>'; // Clear existing options
        const availableChallenges = getChallenges();
        availableChallenges.forEach(challenge => {
            const option = document.createElement('option');
            option.value = challenge.id;
            let textContent = challenge.name;
            if (challenge.completed) {
                textContent += ` (Completed - Score: ${challenge.score})`;
            } else if (!challenge.unlocked) {
                textContent += ` (Locked)`;
                option.disabled = true;
            }
            option.textContent = textContent;
            challengeSelect.appendChild(option);
        });
    }
    populateChallengeSelect();
    updateOverallProgress();

    // Challenge control buttons
    challengeResetButton.addEventListener('click', () => {
        // Logic to reset the current challenge
        // This will likely involve calling a function in ChallengeManager
    });

    challengeExitButton.addEventListener('click', () => {
        // Logic to exit the current challenge and return to main simulation
        challengePanel.style.display = 'none';
        // Potentially reset simulation to a default state
    });

    // VIZ-01: Real-time Force Chain Visualization
    let showForceChains = false;
    forceChainsCheckbox.addEventListener('change', (event) => {
        showForceChains = event.target.checked;
    });

    eventEmitter.on('simulation:forceChainsUpdated', (forceChains) => {
        if (!showForceChains) return;

        const context = getRender().context;
        context.beginPath();
        
        forceChains.forEach(chain => {
            context.moveTo(chain.x1, chain.y1);
            context.lineTo(chain.x2, chain.y2);
        });
        
        context.strokeStyle = 'rgba(255, 165, 0, 0.7)';
        context.lineWidth = 2;
        context.stroke();
    });

    // VIZ-02: Jansen Effect Pressure Graph
    jansenCheckbox.addEventListener('change', (event) => {
        graphContainer.style.display = event.target.checked ? 'block' : 'none';
    });

    Events.on(engine, 'beforeUpdate', () => {
        wallSensors.forEach(sensor => sensor.pressure *= 0.98);
    });

    Events.on(engine, 'collisionActive', (event) => {
        const pairs = event.pairs;
        for (let i = 0; i < pairs.length; i++) {
            const pair = pairs[i];
            const bodyA = pair.bodyA;
            const bodyB = pair.bodyB;

            wallSensors.forEach((sensor) => {
                if (bodyA === sensor.left || bodyA === sensor.right || bodyB === sensor.left || bodyB === sensor.right) {
                    sensor.pressure += pair.collision.depth * 0.1;
                }
            });
        }
    });

    Events.on(getRender(), 'afterRender', drawPressureGraph);

    // Results overlay buttons
    resultsCloseBtn.addEventListener('click', () => {
        resultsOverlay.style.display = 'none';
    });

    resultsRetryBtn.addEventListener('click', () => {
        resultsOverlay.style.display = 'none';
        // Logic to retry the current challenge
    });

    resultsMenuBtn.addEventListener('click', () => {
        resultsOverlay.style.display = 'none';
        // Logic to return to the main menu/simulation selection
        // This will be handled by main.js
    });
}

/**
 * Updates the overall progress display for challenges.
 */
function updateOverallProgress() {
    const completedCount = userProgression.getCompletedChallenges().length;
    const totalChallenges = Object.keys(challenges).length;
    overallProgress.textContent = `Challenges Completed: ${completedCount} / ${totalChallenges}`;
}

/**
 * Displays the results overlay with a message, score, and options to retry or proceed.
 * @param {string} message - The message to display (e.g., "Challenge Complete!").
 * @param {number} score - The score achieved in the challenge (e.g., 1, 2, or 3 stars).
 * @param {string} currentChallengeId - The ID of the challenge that was just completed.
 * @param {string|null} nextChallengeId - The ID of the next challenge to unlock, or null if none.
 */
export function showResultsOverlay(message, score, currentChallengeId, nextChallengeId = null) {
    resultsMessage.textContent = message;
    resultsScore.textContent = `${score} / 3 Stars`;
    updateStarRating(score);

    resultsRetryBtn.onclick = () => {
        resultsOverlay.style.display = 'none';
        // This will trigger the loadChallengeButton click in main.js
        // which will handle the reset and setup for the current challenge.
        // We need to ensure the current challenge is still selected.
        challengeSelect.value = currentChallengeId;
        loadChallengeButton.click();
    };

    const nextChallenge = userProgression.getNextChallenge(currentChallengeId);
    if (nextChallenge) {
        resultsNextBtn.style.display = 'block';
        resultsNextBtn.onclick = () => {
            resultsOverlay.style.display = 'none';
            challengeSelect.value = nextChallenge;
            loadChallengeButton.click();
        };
    } else {
        resultsNextBtn.style.display = 'none';
    }

    resultsOverlay.style.display = 'flex';
}

/**
 * Updates the visual star rating based on the provided score.
 * @param {number} score - The score (number of stars) to display.
 */
function updateStarRating(score) {
    const stars = starRating.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < score) {
            star.style.color = 'gold';
        } else {
            star.style.color = 'gray';
        }
    });
}

/**
 * Draws the Jansen Effect pressure graph on the canvas.
 * The graph visualizes the pressure detected by `wallSensors`.
 */
function drawPressureGraph() {
    if (!jansenCheckbox.checked) return;

    graphCtx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);

    const maxPressure = Math.max(...wallSensors.map(s => s.pressure), 1);

    for (let i = 0; i < wallSensors.length; i++) {
        const sensor = wallSensors[i];
        const barWidth = (sensor.pressure / maxPressure) * graphCanvas.width;
        const y = (i / wallSensors.length) * graphCanvas.height;
        const barHeight = graphCanvas.height / wallSensors.length;

        graphCtx.fillStyle = `rgba(46, 204, 113, ${0.5 + (sensor.pressure / maxPressure) * 0.5})`;
        graphCtx.fillRect(0, y, barWidth, barHeight);

        graphCtx.fillStyle = '#ecf0f1';
        graphCtx.font = '10px Arial';
        if (sensor.pressure > 0.5) {
            graphCtx.fillText(sensor.pressure.toFixed(1), barWidth + 5, y + barHeight / 2 + 4);
        }
    }

    graphCtx.fillStyle = '#ecf0f1';
    graphCtx.font = '12px Arial';
    graphCtx.fillText('Top', graphCanvas.width - 30, 15);
    graphCtx.fillText('Bottom', graphCanvas.width - 50, graphCanvas.height - 5);
}

// EDU-01: Educational Tooltips
const tooltipButtons = document.querySelectorAll('.tooltip-btn');
const closeButtons = document.querySelectorAll('.close-btn');
const overlays = document.querySelectorAll('.tooltip-overlay');

tooltipButtons.forEach(button => {
    button.addEventListener('click', () => {
        const tooltipId = button.getAttribute('data-tooltip');
        document.getElementById(tooltipId).style.display = 'flex';
    });
});

const closeAllTooltips = () => {
    overlays.forEach(overlay => {
        overlay.style.display = 'none';
    });
};

closeButtons.forEach(button => {
    button.addEventListener('click', closeAllTooltips);
});

overlays.forEach(overlay => {
    overlay.addEventListener('click', (event) => {
        if (event.target === overlay) {
            closeAllTooltips();
        }
    });
});