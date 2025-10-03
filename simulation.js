// simulation.js
// This file will handle the Matter.js physics engine, world, and rendering.

import { Engine, Render, Runner, World, Bodies, Events } from 'matter-js';
import { eventEmitter } from './EventEmitter.js';

const engine = Engine.create();
const world = engine.world;
let render;
let runner;
let container;
const wallSensors = []; // Exported for access in main.js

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

    // CORE-01.1: Handle Page Visibility to Pause/Resume Simulation
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            Runner.stop(runner);
            eventEmitter.emit('simulation:paused');
        } else {
            Runner.run(runner, engine);
            eventEmitter.emit('simulation:resumed');
        }
    });

    // Emit force chain data after each update
    Events.on(engine, 'afterUpdate', () => {
        const forceChainData = calculateForceChains(engine.pairs.list);
        eventEmitter.emit('simulation:forceChainsUpdated', forceChainData);
    });
}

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
}

export { engine, world, render, runner, wallSensors };