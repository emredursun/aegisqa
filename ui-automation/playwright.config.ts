import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { Timeouts } from '@shared/constants/timeouts';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const BASE_URL = process.env.PARABANK_URL || 'http://localhost:8080';

/**
 * Playwright Configuration for AegisQA UI Tests
 * 
 * All timeouts are sourced from the centralized {@link Timeouts} module.
 * To scale all timeouts (e.g., for CI), set AEGISQA_TIMEOUT_MULTIPLIER env var.
 * 
 * ## Projects
 * 
 * | Project | What it runs | When to use |
 * |---------|-------------|-------------|
 * | `chromium` | Functional tests only | Default, every PR |
 * | `firefox` | Functional tests only | Cross-browser validation |
 * | `webkit` | Functional tests only | Cross-browser validation |
 * | `visual-regression` | `*.visual.spec.ts` only | Visual baseline comparison |
 * | `accessibility` | `*.a11y.spec.ts` only | WCAG compliance checks |
 * 
 * ### Running specific projects
 * ```bash
 * npx playwright test --project=chromium           # Functional tests only
 * npx playwright test --project=visual-regression   # Visual regression only
 * npx playwright test --project=accessibility       # Accessibility only
 * ```
 * 
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './src/tests',
  outputDir: './test-results',

  /* Maximum time one test can run */
  timeout: Timeouts.TEST_RUNNER.TEST_CASE,

  /* Assertion timeout */
  expect: {
    timeout: Timeouts.TEST_RUNNER.EXPECT,
    toHaveScreenshot: {
      maxDiffPixels: 100,
      threshold: 0.2,
    },
  },

  /* Run tests in files in parallel */
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code */
  forbidOnly: !!process.env.CI,

  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,

  /* Limit parallel workers on CI */
  workers: process.env.CI ? 1 : undefined,

  /* Reporter to use */
  reporter: [
    ['html', { outputFolder: './test-results/html-report' }],
    ['allure-playwright', { outputFolder: './test-results/allure-results' }],
    ['list'],
  ],

  /* Shared settings for all projects */
  use: {
    baseURL: BASE_URL,
    
    /* Navigation timeout */
    navigationTimeout: Timeouts.NAVIGATION.PAGE_LOAD,
    
    /* Action timeout (click, fill, etc.) */
    actionTimeout: Timeouts.ELEMENT.CLICKABLE,

    /* Collect trace when retrying the failed test */
    trace: 'on-first-retry',

    /* Screenshot on failure */
    screenshot: 'only-on-failure',

    /* Video on failure */
    video: 'retain-on-failure',

    /* Extra HTTP headers */
    extraHTTPHeaders: {
      'Accept': 'application/json, text/html',
    },
  },

  /* Configure projects for major browsers */
  projects: [
    /* ─────────────────────────────────────────────────────────
       FUNCTIONAL TEST PROJECTS
       These run standard *.spec.ts files but EXCLUDE specialized
       test types (visual, accessibility) to prevent false failures.
       ───────────────────────────────────────────────────────── */
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: [
        /.*\.visual\.spec\.ts/,
        /.*\.a11y\.spec\.ts/,
      ],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: [
        /.*\.visual\.spec\.ts/,
        /.*\.a11y\.spec\.ts/,
      ],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: [
        /.*\.visual\.spec\.ts/,
        /.*\.a11y\.spec\.ts/,
      ],
    },

    /* ─────────────────────────────────────────────────────────
       VISUAL REGRESSION PROJECT
       Runs only *.visual.spec.ts files with a fixed viewport
       for deterministic screenshot comparisons.
       
       Update baselines: npx playwright test --project=visual-regression --update-snapshots
       ───────────────────────────────────────────────────────── */
    {
      name: 'visual-regression',
      testMatch: /.*\.visual\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        // Consistent viewport for visual comparisons
        viewport: { width: 1280, height: 720 },
      },
    },

    /* ─────────────────────────────────────────────────────────
       ACCESSIBILITY TESTING PROJECT
       Runs only *.a11y.spec.ts files using @axe-core/playwright.
       Validates WCAG 2.1 AA compliance.
       ───────────────────────────────────────────────────────── */
    {
      name: 'accessibility',
      testMatch: /.*\.a11y\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
