// challenges/stableArch.js
// Defines the "Build a Stable Arch" challenge.

import { Bodies, World } from 'matter-js';

export const stableArchChallenge = {
    name: "Build a Stable Arch",
    description: "Construct a very stable arch using the provided blocks that can withstand a heavy load.",
    setup: (world, container) => {
        // Clear existing removable bodies (if any from previous challenge)
        World.remove(world, World.allBodies(world).filter(body => body.isRemovable));

        // Add static base pillars
        const baseA = Bodies.rectangle(container.clientWidth / 2 - 120, container.clientHeight - 50, 50, 120, { isStatic: true, label: 'baseA' });
        const baseB = Bodies.rectangle(container.clientWidth / 2 + 120, container.clientHeight - 50, 50, 120, { isStatic: true, label: 'baseB' });
        World.add(world, [baseA, baseB]);

        // Add some blocks for the user to build with
        const blockOptions = { restitution: 0.7, friction: 0.8, density: 0.002, isRemovable: true };
        World.add(world, [
            Bodies.rectangle(container.clientWidth / 2 - 90, container.clientHeight - 220, 80, 30, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 + 90, container.clientHeight - 220, 80, 30, blockOptions),
            Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 270, 80, 30, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 - 50, container.clientHeight - 320, 80, 30, blockOptions),
            Bodies.rectangle(container.clientWidth / 2 + 50, container.clientHeight - 320, 80, 30, blockOptions),
            Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 370, 80, 30, blockOptions),
        ]);

        // Add a "load" body to test the arch
        const load = Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 450, 100, 100, { density: 1.0, isRemovable: true, label: 'load' });
        World.add(world, load);
    },
    checkWinCondition: (world) => {
        // Win condition: check if the 'load' body is above a certain height and stable
        const loadBody = World.allBodies(world).find(body => body.label === 'load');
        if (loadBody && loadBody.position.y < (container.clientHeight - 400) && loadBody.speed < 0.1) {
            return { win: true, score: 3, message: "Arch is stable and holding the load!" };
        }
        return { win: false, score: 0, message: "Keep building a stronger arch!" };
    },
    calculateScore: (world) => {
        const loadBody = World.allBodies(world).find(body => body.label === 'load');
        if (loadBody && loadBody.position.y < (container.clientHeight - 400) && loadBody.speed < 0.1) {
            return 3; // Example score
        }
        return 0;
    }
};