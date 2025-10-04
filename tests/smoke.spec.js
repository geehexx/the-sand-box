import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('http://127.0.0.1:8080/index.html'); // Assuming a local server is running

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/The-Sand-Box/);
});

test('has simulation container', async ({ page }) => {
  await page.goto('http://127.0.0.1:8080/index.html');
  const simulationContainer = page.locator('#simulation-container');
  await expect(simulationContainer).toBeVisible();
});