// ChallengeManager.js
// This file will manage the loading, starting, and state of challenges.

import { archChallenge } from './challenges/arch.js';
import { funnelChallenge } from './challenges/funnel.js';
import { stableArchChallenge } from './challenges/stableArch.js';
import { userProgression } from './UserProgression.js';

export const challenges = {
    arch: { ...archChallenge, id: 'arch' },
    funnel: { ...funnelChallenge, id: 'funnel' },
    stableArch: { ...stableArchChallenge, id: 'stableArch' },
};

// Add a getter for challenges that includes unlocked status
export function getChallenges() {
    const allChallenges = Object.values(challenges);
    return allChallenges.map(challenge => ({
        ...challenge,
        unlocked: userProgression.isChallengeUnlocked(challenge.id),
        completed: userProgression.isChallengeCompleted(challenge.id),
        score: userProgression.getChallengeScore(challenge.id)
    }));
}