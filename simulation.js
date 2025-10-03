/**
 * @file Manages the Matter.js physics simulation, including the engine, world, and rendering.
 * @author Your Name <you@example.com>
 */

import { Engine, Render, Runner, World, Bodies, Events } from 'matter-js';
import { eventEmitter } from './EventEmitter.js';

const engine = Engine.create();
const world = engine.world;
let render;
let runner;
let container;
const wallSensors = [];

/**
 * Initializes the Matter.js simulation, including the renderer, runner, and event listeners.
 * @param {HTMLElement} simulationContainer - The HTML element to render the simulation within.
 */
export function initSimulation(simulationContainer) {
    container = simulationContainer;

    render = Render.create({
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
    runner = Runner.create();
    Runner.run(runner, engine);
    eventEmitter.on('ui:gravityChanged', (data) => {
        engine.gravity.y = data.y;
    });

    eventEmitter.on('ui:frictionChanged', (data) => {
        // This will need to be handled in main.js for new particles
        // and potentially for existing particles if a global update is desired.
        // For now, we'll just acknowledge the event.
        console.log(`Friction changed to: ${data.friction}`);
    });

    eventEmitter.on('ui:pauseSimulation', () => {
        Runner.stop(runner);
    });

    eventEmitter.on('ui:resumeSimulation', () => {
        Runner.run(runner, engine);
    });

    eventEmitter.on('ui:resetSimulation', () => {
        World.clear(world, false);
        setupStaticEnvironment();
        // Re-add particles if needed, or let main.js handle it.
    });

    
    // Emit force chain data after each update
    Events.on(engine, 'afterUpdate', () => {
        const forceChainData = calculateForceChains(engine.pairs.list);
        eventEmitter.emit('simulation:forceChainsUpdated', forceChainData);
    });
}

/**
 * Calculates force chains based on active collisions in the Matter.js world.
 * @param {Array<Object>} pairs - An array of collision pairs from the Matter.js engine.
 * @returns {Array<Object>} An array of force chain data, each with x1, y1, x2, y2 coordinates.
 */
function calculateForceChains(pairs) {
    const forceChains = [];
    const maxForce = 5; 

    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];
        if (!pair.isActive) continue;

        const collision = pair.collision;
        for (let j = 0; j < collision.supports.length; j++) {
            const support = collision.supports[j];
            const force = Math.min(collision.depth * 0.2, maxForce); 

            if (force < 0.5) continue;

            forceChains.push({
                x1: support.x,
                y1: support.y,
                x2: support.x - collision.normal.x * force,
                y2: support.y - collision.normal.y * force
            });
        }
    }
    return forceChains;
}

/**
 * Sets up the static environment for the simulation, including ground, containing walls, and Jansen Effect sensors.
 * Emits a 'simulation:staticEnvironmentReady' event with wall sensor data when complete.
 */
export function setupStaticEnvironment() {
    const ground = Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 25, container.clientWidth, 50, { isStatic: true });
    
    // Create sensor walls for Jansen Effect
    const numSensors = 20;
    const sensorHeight = container.clientHeight / numSensors;
    wallSensors.length = 0; // Clear existing sensors
    for (let i = 0; i < numSensors; i++) {
        const y = sensorHeight * i + sensorHeight / 2;
        const leftSensor = Bodies.rectangle(5, y, 10, sensorHeight, { isStatic: true, isSensor: true, label: `sensor-left-${i}` });
        const rightSensor = Bodies.rectangle(container.clientWidth - 5, y, 10, sensorHeight, { isStatic: true, isSensor: true, label: `sensor-right-${i}` });
        wallSensors.push({ left: leftSensor, right: rightSensor, pressure: 0 });
        World.add(world, [leftSensor, rightSensor]);
    }
    
    // Add thin containing walls that are not sensors
    const containingLeftWall = Bodies.rectangle(0, container.clientHeight / 2, 1, container.clientHeight, { isStatic: true });
    const containingRightWall = Bodies.rectangle(container.clientWidth, container.clientHeight / 2, 1, container.clientHeight, { isStatic: true });

    World.add(world, [ground, containingLeftWall, containingRightWall]);
    eventEmitter.emit('simulation:staticEnvironmentReady', { wallSensors: wallSensors });
}

export { engine, world, render, runner };