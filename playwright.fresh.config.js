// @ts-check
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  reporter: [['html', { open: 'never' }]], // Disable automatic opening of the HTML report
  use: {
    trace: 'on-first-retry',
    baseURL: 'http://localhost:8000', // Set base URL for tests
  },
});