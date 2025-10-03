// utils.js
// This file will contain shared utility functions.

import { Runner } from 'matter-js';

export function handleVisibilityChange(runner, engine) {
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            Runner.stop(runner);
            console.log('Simulation paused due to tab being hidden.');
        } else {
            Runner.run(runner, engine);
            console.log('Simulation resumed due to tab being visible.');
        }
    });
}