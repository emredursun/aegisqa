/**
 * Visual Regression Tests
 *
 * Captures and compares screenshots of key pages to detect
 * unintended visual changes. Uses Playwright's built-in
 * screenshot comparison with configurable thresholds.
 *
 * ## How it works
 * 1. First run: Captures baseline screenshots (saved to `__screenshots__/`)
 * 2. Subsequent runs: Compares current screenshots against baselines
 * 3. Differences beyond threshold trigger test failure
 *
 * ## Updating baselines
 * ```bash
 * npx playwright test --project=visual-regression --update-snapshots
 * ```
 *
 * ## Configuration
 * - maxDiffPixels: 100 (from playwright.config.ts)
 * - threshold: 0.2 (pixel comparison sensitivity)
 * - viewport: 1280x720 (fixed for consistency)
 *
 * @group visual
 * @project visual-regression
 */

import { test, expect } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

// ═══════════════════════════════════════════════════════════
//  SCREENSHOT OPTIONS
// ═══════════════════════════════════════════════════════════

/** Default screenshot comparison options */
const SCREENSHOT_OPTIONS = {
  /** Maximum allowed pixel difference */
  maxDiffPixels: 150,
  /** Pixel comparison threshold (0-1, lower = stricter) */
  threshold: 0.2,
  /** Mask dynamic content to prevent false positives */
  animations: 'disabled' as const,
};

/** Options for full-page screenshots */
const FULL_PAGE_OPTIONS = {
  ...SCREENSHOT_OPTIONS,
  fullPage: true,
  maxDiffPixels: 300, // More lenient for full-page comparisons
};

// ═══════════════════════════════════════════════════════════
//  PUBLIC PAGES (No Auth Required)
// ═══════════════════════════════════════════════════════════

test.describe('Visual Regression — Public Pages', () => {
  test.beforeEach(async () => {
    await allure.epic('Visual Regression');
    await allure.feature('Public Pages');
  });

  test('login page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Login Page');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    // Mask dynamic elements that change between runs
    const dynamicElements = [
      page.locator('.captcha'),       // CAPTCHA if present
      page.locator('[data-testid="timestamp"]'),
      page.locator('.news-date'),     // News dates
    ];

    await expect(page).toHaveScreenshot('login-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: dynamicElements,
    });
  });

  test('registration page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Registration Page');

    await page.goto('/parabank/register.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('registration-page.png', SCREENSHOT_OPTIONS);
  });

  test('about page should match baseline', async ({ page }) => {
    await allure.severity('minor');
    await allure.story('About Page');

    await page.goto('/parabank/about.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('about-page.png', SCREENSHOT_OPTIONS);
  });

  test('contact page should match baseline', async ({ page }) => {
    await allure.severity('minor');
    await allure.story('Contact Page');

    await page.goto('/parabank/contact.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('contact-page.png', SCREENSHOT_OPTIONS);
  });
});

// ═══════════════════════════════════════════════════════════
//  AUTHENTICATED PAGES
// ═══════════════════════════════════════════════════════════

test.describe('Visual Regression — Authenticated Pages', () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('Visual Regression');
    await allure.feature('Authenticated Pages');

    await loginPage.login('john', 'demo');
  });

  test('accounts overview should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Accounts Overview');

    await page.goto('/parabank/overview.htm');
    await page.waitForLoadState('networkidle');

    // Wait for account data to load
    await page.waitForSelector('#accountTable', { state: 'visible', timeout: 10000 }).catch(() => {});

    // Mask dynamic content (balances, account numbers)
    const dynamicElements = [
      page.locator('#accountTable td'),  // Account balances change
    ];

    await expect(page).toHaveScreenshot('accounts-overview.png', {
      ...SCREENSHOT_OPTIONS,
      mask: dynamicElements,
      maxDiffPixels: 200,
    });
  });

  test('transfer funds page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Transfer Funds');

    await page.goto('/parabank/transfer.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('transfer-funds-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: [page.locator('select#fromAccountId'), page.locator('select#toAccountId')],
    });
  });

  test('bill pay page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Bill Pay');

    await page.goto('/parabank/billpay.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('bill-pay-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: [page.locator('select#fromAccountId')],
    });
  });

  test('open new account page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Open New Account');

    await page.goto('/parabank/openaccount.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('open-account-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: [page.locator('select#fromAccountId')],
    });
  });

  test('request loan page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Request Loan');

    await page.goto('/parabank/requestloan.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('request-loan-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: [page.locator('select#fromAccountId')],
    });
  });

  test('find transactions page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Find Transactions');

    await page.goto('/parabank/findtrans.htm');
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('find-transactions-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: [page.locator('select#accountId')],
    });
  });

  test('update profile page should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Update Profile');

    await page.goto('/parabank/updateprofile.htm');
    await page.waitForLoadState('networkidle');

    // Mask pre-filled form data
    const formFields = [
      page.locator('#customer\\.firstName'),
      page.locator('#customer\\.lastName'),
      page.locator('#customer\\.address\\.street'),
      page.locator('#customer\\.address\\.city'),
      page.locator('#customer\\.address\\.state'),
      page.locator('#customer\\.address\\.zipCode'),
      page.locator('#customer\\.phoneNumber'),
    ];

    await expect(page).toHaveScreenshot('update-profile-page.png', {
      ...SCREENSHOT_OPTIONS,
      mask: formFields,
    });
  });
});

// ═══════════════════════════════════════════════════════════
//  COMPONENT-LEVEL SCREENSHOTS
// ═══════════════════════════════════════════════════════════

test.describe('Visual Regression — Components', () => {
  test.beforeEach(async () => {
    await allure.epic('Visual Regression');
    await allure.feature('Components');
  });

  test('header navigation should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Header');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const header = page.locator('#headerPanel');
    if (await header.isVisible()) {
      await expect(header).toHaveScreenshot('component-header.png', SCREENSHOT_OPTIONS);
    }
  });

  test('footer should match baseline', async ({ page }) => {
    await allure.severity('minor');
    await allure.story('Footer');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const footer = page.locator('#footerPanel');
    if (await footer.isVisible()) {
      await expect(footer).toHaveScreenshot('component-footer.png', SCREENSHOT_OPTIONS);
    }
  });

  test('left panel navigation should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Left Panel');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const leftPanel = page.locator('#leftPanel');
    if (await leftPanel.isVisible()) {
      await expect(leftPanel).toHaveScreenshot('component-left-panel.png', SCREENSHOT_OPTIONS);
    }
  });

  test('login form should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Login Form');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const loginPanel = page.locator('#loginPanel');
    if (await loginPanel.isVisible()) {
      await expect(loginPanel).toHaveScreenshot('component-login-form.png', SCREENSHOT_OPTIONS);
    }
  });
});

// ═══════════════════════════════════════════════════════════
//  ERROR STATE SCREENSHOTS
// ═══════════════════════════════════════════════════════════

test.describe('Visual Regression — Error States', () => {
  test.beforeEach(async () => {
    await allure.epic('Visual Regression');
    await allure.feature('Error States');
  });

  test('login error state should match baseline', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Login Error');

    await page.goto('/parabank/index.htm');

    // Trigger login error
    await page.locator('input[name="username"]').fill('invalid_user');
    await page.locator('input[name="password"]').fill('invalid_pass');
    await page.locator('input[value="Log In"]').click();
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveScreenshot('error-login-failed.png', SCREENSHOT_OPTIONS);
  });

  test('404 page should match baseline', async ({ page }) => {
    await allure.severity('minor');
    await allure.story('404 Page');

    await page.goto('/parabank/nonexistent-page.htm');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveScreenshot('error-404-page.png', {
      ...SCREENSHOT_OPTIONS,
      maxDiffPixels: 200,
    });
  });
});
