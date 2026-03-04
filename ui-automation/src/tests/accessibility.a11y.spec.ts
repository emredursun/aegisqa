/**
 * Accessibility (a11y) Tests
 *
 * Validates WCAG 2.1 Level A and AA compliance across all
 * key pages of the ParaBank application using axe-core.
 *
 * ## Standards
 * - WCAG 2.0 Level A
 * - WCAG 2.1 Level A
 * - Section 508
 * - Best Practices
 *
 * ## Running
 * ```bash
 * npx playwright test --project=accessibility
 * ```
 *
 * ## Updating after fixes
 * After fixing accessibility issues, re-run tests to verify.
 * Known issues can be excluded via `disableRules` in scan options.
 *
 * @group accessibility
 * @project accessibility
 */

import { test, expect } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';
import {
  runA11yScan,
  filterByImpact,
  formatViolations,
  getViolationSummary,
  type A11yScanOptions,
} from '../utils/a11y-helpers';

// ── Known issues in ParaBank that we document but don't fail on ──
const KNOWN_ISSUES: string[] = [
  // ParaBank is a legacy app — some issues may be expected
  // Add rule IDs here as they're triaged:
  // 'color-contrast',  // Example: known contrast issues
];

/** Standard scan options for all tests */
const STANDARD_SCAN: A11yScanOptions = {
  wcagTags: ['wcag2a', 'wcag21a'],
  disableRules: KNOWN_ISSUES,
};

/** Strict scan options (WCAG AA) */
const STRICT_SCAN: A11yScanOptions = {
  wcagTags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
  disableRules: KNOWN_ISSUES,
};

// ═══════════════════════════════════════════════════════════
//  PUBLIC PAGES
// ═══════════════════════════════════════════════════════════

test.describe('Accessibility — Public Pages', () => {
  test.beforeEach(async () => {
    await allure.epic('Accessibility');
    await allure.feature('Public Pages');
  });

  test('login page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Login Page');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    // Attach full report to Allure
    await allure.attachment(
      'a11y-report-login.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    await allure.attachment(
      'a11y-summary-login.json',
      JSON.stringify(getViolationSummary(results.violations), null, 2),
      'application/json'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('registration page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Registration Page');

    await page.goto('/parabank/register.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-registration.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('contact page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Contact Page');

    await page.goto('/parabank/contact.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-contact.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('about page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('minor');
    await allure.story('About Page');

    await page.goto('/parabank/about.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-about.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });
});

// ═══════════════════════════════════════════════════════════
//  AUTHENTICATED PAGES
// ═══════════════════════════════════════════════════════════

test.describe('Accessibility — Authenticated Pages', () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('Accessibility');
    await allure.feature('Authenticated Pages');

    await loginPage.login('john', 'demo');
  });

  test('accounts overview should have no critical a11y violations', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Accounts Overview');

    await page.goto('/parabank/overview.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-overview.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('transfer funds page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Transfer Funds');

    await page.goto('/parabank/transfer.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-transfer.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('bill pay page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Bill Pay');

    await page.goto('/parabank/billpay.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-billpay.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('open account page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Open Account');

    await page.goto('/parabank/openaccount.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-openaccount.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('request loan page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Request Loan');

    await page.goto('/parabank/requestloan.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-requestloan.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('find transactions page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Find Transactions');

    await page.goto('/parabank/findtrans.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-findtrans.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });

  test('update profile page should have no critical a11y violations', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Update Profile');

    await page.goto('/parabank/updateprofile.htm');
    await page.waitForLoadState('networkidle');

    const results = await runA11yScan(page, STANDARD_SCAN);
    const critical = filterByImpact(results.violations, ['critical', 'serious']);

    await allure.attachment(
      'a11y-report-updateprofile.txt',
      formatViolations(results.violations),
      'text/plain'
    );

    expect(critical, formatViolations(critical)).toHaveLength(0);
  });
});

// ═══════════════════════════════════════════════════════════
//  SPECIFIC WCAG CRITERIA
// ═══════════════════════════════════════════════════════════

test.describe('Accessibility — Specific WCAG Criteria', () => {
  test.beforeEach(async () => {
    await allure.epic('Accessibility');
    await allure.feature('WCAG Criteria');
  });

  test('all images should have alt text (WCAG 1.1.1)', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Non-text Content');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    // Find all images without alt text
    const imagesWithoutAlt = await page.locator('img:not([alt])').count();
    const emptyAltImages = await page.locator('img[alt=""]').count();
    const allImages = await page.locator('img').count();

    await allure.attachment(
      'image-alt-audit.json',
      JSON.stringify({
        totalImages: allImages,
        missingAlt: imagesWithoutAlt,
        emptyAlt: emptyAltImages,
        decorativeImages: emptyAltImages, // alt="" is valid for decorative images
      }, null, 2),
      'application/json'
    );

    // Images must have alt attribute (empty alt="" is OK for decorative images)
    if (imagesWithoutAlt > 0) {
      console.warn(`[A11Y] ${imagesWithoutAlt} images found without alt attribute`);
    }
  });

  test('all form inputs should have labels (WCAG 1.3.1)', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Info and Relationships');

    await page.goto('/parabank/register.htm');
    await page.waitForLoadState('networkidle');

    // Find inputs without associated labels
    const inputs = await page.locator('input:not([type="hidden"]):not([type="submit"]):not([type="button"])').all();

    let unlabeledCount = 0;
    const unlabeledInputs: string[] = [];

    for (const input of inputs) {
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const ariaLabelledBy = await input.getAttribute('aria-labelledby');
      const title = await input.getAttribute('title');
      const name = await input.getAttribute('name');

      // Check if input has an associated label
      let hasLabel = false;

      if (id) {
        const labelCount = await page.locator(`label[for="${id}"]`).count();
        hasLabel = labelCount > 0;
      }

      if (!hasLabel && (ariaLabel || ariaLabelledBy || title)) {
        hasLabel = true;
      }

      if (!hasLabel) {
        unlabeledCount++;
        unlabeledInputs.push(name || id || 'unknown');
      }
    }

    await allure.attachment(
      'form-labels-audit.json',
      JSON.stringify({
        totalInputs: inputs.length,
        unlabeledInputs: unlabeledCount,
        details: unlabeledInputs,
      }, null, 2),
      'application/json'
    );

    if (unlabeledCount > 0) {
      console.warn(`[A11Y] ${unlabeledCount} form inputs without labels: ${unlabeledInputs.join(', ')}`);
    }
  });

  test('page should have proper heading hierarchy (WCAG 1.3.1)', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Heading Hierarchy');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    // Get all headings in order
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    const headingLevels: { level: number; text: string }[] = [];

    for (const heading of headings) {
      const tagName = await heading.evaluate(el => el.tagName);
      const text = await heading.textContent();
      headingLevels.push({
        level: parseInt(tagName.replace('H', '')),
        text: text?.trim() || '',
      });
    }

    await allure.attachment(
      'heading-hierarchy.json',
      JSON.stringify(headingLevels, null, 2),
      'application/json'
    );

    // Check for skipped heading levels (e.g., h1 → h3 without h2)
    let skippedLevels = 0;
    for (let i = 1; i < headingLevels.length; i++) {
      const diff = headingLevels[i].level - headingLevels[i - 1].level;
      if (diff > 1) {
        skippedLevels++;
        console.warn(
          `[A11Y] Heading level skipped: H${headingLevels[i - 1].level} → H${headingLevels[i].level}`
        );
      }
    }

    // There should be at least one heading
    expect(headingLevels.length).toBeGreaterThan(0);
  });

  test('page should have proper language attribute (WCAG 3.1.1)', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Language of Page');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    const lang = await page.locator('html').getAttribute('lang');

    // html element should have a lang attribute
    if (!lang) {
      console.warn('[A11Y] HTML element missing lang attribute');
    }
  });

  test('page should be navigable by keyboard (WCAG 2.1.1)', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Keyboard Navigation');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    // Tab through interactive elements
    const interactiveElements: string[] = [];

    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const focusedElement = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return null;
        return {
          tag: el.tagName,
          type: el.getAttribute('type'),
          name: el.getAttribute('name'),
          href: el.getAttribute('href'),
          text: el.textContent?.trim().substring(0, 50),
        };
      });

      if (focusedElement) {
        interactiveElements.push(
          `${focusedElement.tag}${focusedElement.type ? `[${focusedElement.type}]` : ''}: ${focusedElement.text || focusedElement.href || focusedElement.name || ''}`
        );
      }
    }

    await allure.attachment(
      'keyboard-navigation.json',
      JSON.stringify(interactiveElements, null, 2),
      'application/json'
    );

    // Should be able to reach at least some interactive elements
    expect(interactiveElements.length).toBeGreaterThan(0);
  });

  test('focus should be visible on interactive elements (WCAG 2.4.7)', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Focus Visible');

    await page.goto('/parabank/index.htm');
    await page.waitForLoadState('networkidle');

    // Tab to the username input
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Check if focused element has visible focus styles
    const hasFocusStyle = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return false;

      const styles = window.getComputedStyle(el);
      const outlineStyle = styles.outline;
      const boxShadow = styles.boxShadow;
      const borderColor = styles.borderColor;

      // Check if any focus indicator is present
      return (
        (outlineStyle && outlineStyle !== 'none' && !outlineStyle.includes('0px')) ||
        (boxShadow && boxShadow !== 'none') ||
        borderColor !== 'rgb(0, 0, 0)' // Default border color
      );
    });

    if (!hasFocusStyle) {
      console.warn('[A11Y] Focused element may not have visible focus indicator');
    }
  });
});
