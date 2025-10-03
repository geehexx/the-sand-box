// challenges/funnel.js
// Defines the "Funnel" challenge.

import { Bodies, World } from 'matter-js';

export const funnelChallenge = {
    name: "Funnel",
    description: "Guide all particles through the funnel into the target zone.",
    setup: (world, container) => {
        // Clear existing removable bodies
        World.remove(world, World.allBodies(world).filter(body => body.isRemovable));

        // Add funnel walls
        const funnelA = Bodies.rectangle(container.clientWidth / 2 - 100, container.clientHeight / 2, 200, 20, { isStatic: true, angle: Math.PI * 0.15, label: 'funnelWallA' });
        const funnelB = Bodies.rectangle(container.clientWidth / 2 + 100, container.clientHeight / 2, 200, 20, { isStatic: true, angle: -Math.PI * 0.15, label: 'funnelWallB' });
        World.add(world, [funnelA, funnelB]);

        // Add a target zone (sensor)
        const targetZone = Bodies.rectangle(container.clientWidth / 2, container.clientHeight - 100, 150, 50, { isStatic: true, isSensor: true, label: 'targetZone', render: { fillStyle: '#2ecc71' } });
        World.add(world, targetZone);

        // Add particles to be guided
        for (let i = 0; i < 20; i++) {
            const x = container.clientWidth / 2 + (Math.random() - 0.5) * 50;
            const particle = Bodies.circle(x, 50, 10, { restitution: 0.7, friction: 0.1, isRemovable: true, label: 'challengeParticle' });
            World.add(world, particle);
        }
    },
    checkWinCondition: (world) => {
        const targetZone = World.allBodies(world).find(body => body.label === 'targetZone');
        const particlesInTarget = World.allBodies(world).filter(body => body.label === 'challengeParticle' && Matter.Bounds.contains(targetZone.bounds, body.position));
        
        if (particlesInTarget.length >= 15) { // Win if 15 or more particles are in the target zone
            return { win: true, score: 3, message: `Success! ${particlesInTarget.length} particles in target.` };
        }
        return { win: false, score: 0, message: `${particlesInTarget.length} particles in target. Need 15!` };
    },
    calculateScore: (world) => {
        const targetZone = World.allBodies(world).find(body => body.label === 'targetZone');
        const particlesInTarget = World.allBodies(world).filter(body => body.label === 'challengeParticle' && Matter.Bounds.contains(targetZone.bounds, body.position));
        
        if (particlesInTarget.length >= 20) return 3;
        if (particlesInTarget.length >= 15) return 2;
        if (particlesInTarget.length >= 10) return 1;
        return 0;
    }
};