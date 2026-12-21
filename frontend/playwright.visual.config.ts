import { defineConfig, devices } from '@playwright/test';

/**
 * The screenshot review (`npm run screenshots`), kept apart from the e2e suite:
 * it saves pictures for a person to compare with docs/ui/figma/ and asserts
 * nothing about behaviour. Runs against the same running stack as the suite.
 */
export default defineConfig({
  testDir: './e2e/visual',
  testMatch: '**/*.visual.ts',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.BMAPP_WEB_URL ?? 'http://127.0.0.1:5173',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
});
