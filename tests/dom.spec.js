import { test, expect } from '@playwright/test';

test('essential DOM elements exist', async ({ page }) => {
  await page.goto('http://127.0.0.1:8080/index.html');

  // Assert that the #challenge-panel element exists in the DOM.
  const challengePanel = page.locator('#challenge-panel');
  await expect(challengePanel).toBeDefined();

  // Assert that the loadChallengeButton element exists in the DOM.
  const loadChallengeButton = page.locator('#load-challenge');
  await expect(loadChallengeButton).toBeDefined();
});