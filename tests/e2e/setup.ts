/**
 * Kossonou RAG - E2E Test Setup
 *
 * This file configures Playwright for end-to-end testing of the application.
 *
 * Prerequisites:
 * - Node.js >= 18
 * - Playwright installed: npx playwright install
 * - Development server running: bun run dev
 * - Database seeded with test data
 *
 * Installation:
 * ```bash
 * # Install Playwright
 * bun add -D @playwright/test
 *
 * # Install browsers
 * npx playwright install chromium
 *
 * # Run E2E tests
 * npx playwright test
 *
 * # Run specific spec
 * npx playwright test tests/e2e/auth.spec.ts
 *
 * # Run in headed mode
 * npx playwright test --headed
 *
 * # Run with UI
 * npx playwright test --ui
 *
 * # Debug
 * npx playwright test --debug
 * ```
 *
 * Configuration:
 * - Base URL: http://localhost:3000
 * - Default timeout: 30 seconds
 * - Screenshot on failure: only on first retry
 * - Video: retain on failure
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
  ],
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Desktop Safari',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  webServer: {
    command: 'bun run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
