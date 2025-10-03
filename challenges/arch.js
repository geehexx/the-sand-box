// challenges/arch.js
// Defines the "Build an Arch" challenge.

import { Bodies, World } from 'matter-js';

export const archChallenge = {
    name: "Build an Arch",
    description: "Construct a stable arch using the provided blocks that can withstand a small load.",
    setup: (world, container) => {
        // Clear existing removable bodies (if any from previous challenge)
        World.remove(world, World.allBodies(world).filter(body => body.isRemovable));

        // Add static base pillars
        const baseA = Bodies.rectangle(container.clientWidth / 2 - 100, container.clientHeight - 50, 40, 100, { isStatic: true, label: 'baseA' });
        const baseB = Bodies.rectangle(container.clientWidth / 2 + 100, container.clientHeight - 50, 40, 100, { isStatic: true, label: 'baseB' });
        World.add(world, [baseA, baseB]);

        // Add some blocks for the user to build with
        const blockOptions = { restitution: 0.8, friction: 0.9, isRemovable: true };
        World.add(world, [
            Bodies.rectangle(container.clientWidth / 2 - 70, container.clientHeight - 200, 60, 20, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 + 70, container.clientHeight - 200, 60, 20, blockOptions),
            Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 250, 60, 20, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 - 30, container.clientHeight - 300, 60, 20, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 + 30, container.clientHeight - 300, 60, 20, blockOptions),
        ]);

        // Add a "load" body to test the arch
        const load = Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 400, 80, 80, { density: 0.5, isRemovable: true, label: 'load' });
        World.add(world, load);
    },
    checkWinCondition: (world) => {
        // Simplified win condition: check if the 'load' body is above a certain height
        const loadBody = World.allBodies(world).find(body => body.label === 'load');
        if (loadBody && loadBody.position.y < (container.clientHeight - 350)) {
            return { win: true, score: 3, message: "Arch is stable!" };
        }
        return { win: false, score: 0, message: "Keep building!" };
    },
    calculateScore: (world) => {
        const loadBody = World.allBodies(world).find(body => body.label === 'load');
        if (loadBody && loadBody.position.y < (container.clientHeight - 350)) {
            return 3; // Example score
        }
        return 0;
    }
};