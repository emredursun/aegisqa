/**
 * AegisQA Database Automation — Playwright Configuration
 *
 * Configures Playwright Test as the test runner for database validation tests.
 * No browser is launched — tests run in pure Node.js against PostgreSQL.
 *
 * @see https://playwright.dev/docs/test-configuration
 */

import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from project root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export default defineConfig({
  testDir: './src/tests',
  testMatch: '**/*.spec.ts',

  /* ── Timeouts ─────────────────────────────────────────── */
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },

  /* ── Execution ────────────────────────────────────────── */
  // Database tests must run serially to avoid transaction conflicts
  fullyParallel: false,
  workers: 1,

  /* ── Retries ──────────────────────────────────────────── */
  retries: process.env.CI ? 1 : 0,

  /* ── Reporting ────────────────────────────────────────── */
  reporter: [
    ['list'],
    ['html', { outputFolder: '../reports/db-report', open: 'never' }],
    ['allure-playwright', { resultsDir: '../reports/allure-results/db' }],
  ],

  /* ── Global Setup / Teardown ──────────────────────────── */
  // No browser projects needed — database tests are headless by nature
  projects: [
    {
      name: 'database',
      testDir: './src/tests',
    },
  ],
});
