import { test, expect } from '@playwright/test';

test.describe('Challenge Mode Happy Path', () => {
  test('successfully completes a challenge', async ({ page }) => {
    await page.goto('http://127.0.0.1:8080/index.html');
    await page.waitForLoadState('domcontentloaded'); // Wait for DOM to be fully loaded
    

    // Wait for initSimulation to be available, indicating main.js has executed
    await page.waitForFunction(() => typeof window.initSimulation === 'function');

    // 1. Select a challenge (e.g., "Build an Arch")
    await page.selectOption('#challenge-select', 'arch');

    // Wait for the load challenge button to be enabled
    const loadChallengeButton = page.locator('#load-challenge');
    await page.waitForSelector('#load-challenge');
    await expect(loadChallengeButton).toBeEnabled();

    // 2. Click the "Load Challenge" button
    
    await loadChallengeButton.click();
    

    const challengePanel = page.locator('#challenge-panel');
    await expect(challengePanel).toBeVisible();

    // 3. Verify that the challenge panel is visible and displays the correct challenge title and objective
    await expect(challengePanel).toBeVisible();
    await expect(page.locator('#challenge-title')).toHaveText('Build an Arch');
    await expect(page.locator('#challenge-objective')).toHaveText('Build a stable arch using the provided blocks.');

    // 4. Simulate challenge completion (placeholder for now)
    // In a real scenario, you would interact with the simulation to complete the challenge.
    // For now, we'll manually trigger the win condition for testing purposes if possible,
    // or just proceed to check for the results overlay.
    // Since directly manipulating the Matter.js engine from Playwright is complex,
    // we'll assume the challenge completes and look for the results overlay.
    // A more robust solution would involve exposing a debug function in the app
    // to force a win condition for testing.

    // For now, we'll just wait for the results overlay to appear.
    // This assumes that the simulation eventually reaches a win condition.
    // In a real test, you'd interact with the page to make this happen.
    await page.waitForSelector('#results-overlay', { state: 'visible', timeout: 30000 });

    // 5. Verify that the results overlay appears and displays the correct message
    const resultsOverlay = page.locator('#results-overlay');
    await expect(resultsOverlay).toBeVisible();
    await expect(page.locator('#results-message')).toContainText('Challenge "Build an Arch" Complete!');
    await expect(page.locator('#results-score')).toBeVisible(); // Check if score is displayed
  });
});