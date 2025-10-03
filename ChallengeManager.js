// ChallengeManager.js
// This file will manage the loading, starting, and state of challenges.

import { archChallenge } from './challenges/arch.js';
import { funnelChallenge } from './challenges/funnel.js';

export const challenges = {
    arch: archChallenge,
    funnel: funnelChallenge,
};