// UserProgression.js
// Manages user progress through challenges, storing completed challenges and scores in localStorage.

class UserProgression {
    constructor() {
        this.progress = this.loadProgress();
    }

    loadProgress() {
        const savedProgress = localStorage.getItem('challengeProgress');
        return savedProgress ? JSON.parse(savedProgress) : { completed: {}, unlocked: ['arch'] }; // 'arch' is the first unlocked challenge
    }

    saveProgress() {
        localStorage.setItem('challengeProgress', JSON.stringify(this.progress));
    }

    completeChallenge(challengeId, score) {
        if (!this.progress.completed[challengeId] || this.progress.completed[challengeId].score < score) {
            this.progress.completed[challengeId] = { score: score, timestamp: new Date().toISOString() };
            this.saveProgress();
            this.unlockNextChallenge(challengeId);
        }
    }

    getCompletedChallenges() {
        return Object.keys(this.progress.completed);
    }

    getChallengeScore(challengeId) {
        return this.progress.completed[challengeId] ? this.progress.completed[challengeId].score : 0;
    }

    isChallengeCompleted(challengeId) {
        return !!this.progress.completed[challengeId];
    }

    isChallengeUnlocked(challengeId) {
        return this.progress.unlocked.includes(challengeId);
    }

    unlockNextChallenge(currentChallengeId) {
        const allChallengeIds = ['arch', 'funnel', 'stableArch']; // Define the order of challenges
        const currentIndex = allChallengeIds.indexOf(currentChallengeId);
        if (currentIndex !== -1 && currentIndex < allChallengeIds.length - 1) {
            const nextChallengeId = allChallengeIds[currentIndex + 1];
            if (!this.progress.unlocked.includes(nextChallengeId)) {
                this.progress.unlocked.push(nextChallengeId);
                this.saveProgress();
            }
        }
    }

    getUnlockedChallenges() {
        return this.progress.unlocked;
    }

    resetProgress() {
        this.progress = { completed: {}, unlocked: ['arch'] };
        this.saveProgress();
    }
}

export const userProgression = new UserProgression();