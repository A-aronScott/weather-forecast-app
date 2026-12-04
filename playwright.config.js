import { defineConfig, devices } from '@playwright/test';

// Minimal Playwright config for a small school project.
// Starts with Chromium only to keep test runs fast and light on memory;
// Firefox/WebKit projects can be added later if broader coverage is wanted.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Automatically starts the Vite dev server before tests run, and reuses
  // an already-running one locally so you don't have to start it by hand.
  webServer: {
    command: 'npm run dev -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30 * 1000,
  },
});
