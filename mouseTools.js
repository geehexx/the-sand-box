/**
 * @file Manages custom mouse interaction tools for the Matter.js simulation,
 * including drawing static walls and creating a temporary vibrating body.
 * @author Your Name <you@example.com>
 */

import { Mouse, MouseConstraint, Events, Bodies, World, Body } from 'matter-js';
import { engine, render, world } from './simulation.js';

let currentTool = 'drag';
let mouseConstraint;

let container;

let startPoint = null;
let endPoint = null;
let drawing = false;
let vibrator = null;

/**
 * Initializes the mouse interaction tools. Sets up the Matter.js MouseConstraint
 * and event listeners for custom tools like drawing walls and creating vibrators.
 * @param {HTMLElement} containerInstance - The HTML element representing the simulation container.
 * @param {NodeList} toolRadios - A NodeList of radio buttons for selecting mouse tools.
 */
export function initMouseTools(containerInstance, toolRadios) {
    container = containerInstance;

    const mouse = Mouse.create(render.canvas);
    mouseConstraint = MouseConstraint.create(engine, {
        mouse: mouse,
        constraint: {
            stiffness: 0.2,
            render: {
                visible: false
            }
        }
    });
    World.add(world, mouseConstraint);

    toolRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            currentTool = radio.value;
            mouseConstraint.collisionFilter.mask = (currentTool === 'drag') ? 0xFFFFFFFF : 0x00000000;
        });
    });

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
            if (width > 5 && height > 5) {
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

    Events.on(engine, 'beforeUpdate', () => {
        if (vibrator) {
            const time = engine.timing.timestamp;
            const newY = vibrator.position.y + Math.sin(time * 0.1) * 0.5;
            Body.setPosition(vibrator, { x: vibrator.position.x, y: newY });
        }
    });
}