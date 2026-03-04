import { Page, Locator } from '@playwright/test';
import { TestLogger } from '@shared/utils/logger';
import { withRetry, ElementInteractionError } from '@shared/utils/retry';
import { Timeouts } from '@shared/constants/timeouts';

/**
 * Base Page Object
 * 
 * Abstract base class for all page objects in the AegisQA framework.
 * Provides common navigation, element interaction, and wait utilities
 * with built-in retry logic and structured logging.
 * 
 * All timeouts are sourced from {@link Timeouts} for centralized management.
 * 
 * @abstract
 */
export abstract class BasePage {
  protected readonly page: Page;
  protected readonly logger: TestLogger;

  constructor(page: Page) {
    this.page = page;
    this.logger = new TestLogger(this.constructor.name);
  }

  // ─── Navigation ──────────────────────────────────────────

  /**
   * Navigate to a URL with retry logic.
   * Uses {@link Timeouts.NAVIGATION.PAGE_LOAD} as the default timeout.
   * 
   * @param url     Full or relative URL to navigate to
   * @param options Navigation options
   */
  async navigateTo(
    url: string,
    options?: { 
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle'; 
      timeout?: number;
    }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.NAVIGATION.PAGE_LOAD;
    const waitUntil = options?.waitUntil ?? 'domcontentloaded';

    await withRetry(
      async () => {
        this.logger.info(`Navigating to: ${url}`);
        await this.page.goto(url, { waitUntil, timeout });
      },
      {
        maxAttempts: Timeouts.RETRY.DEFAULT_ATTEMPTS,
        baseDelay: Timeouts.RETRY.BASE_DELAY,
        operationName: `navigate to ${url}`,
      }
    );
  }

  /**
   * Wait for navigation to complete after an action (e.g., form submit).
   * Uses {@link Timeouts.NAVIGATION.POST_ACTION} as the default timeout.
   */
  async waitForNavigation(
    options?: { 
      waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
      timeout?: number;
    }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.NAVIGATION.POST_ACTION;
    const waitUntil = options?.waitUntil ?? 'domcontentloaded';

    this.logger.info(`Waiting for navigation (${waitUntil})`);
    await this.page.waitForLoadState(waitUntil, { timeout });
  }

  // ─── Element Interactions ────────────────────────────────

  /**
   * Click an element with retry logic and visibility wait.
   * 
   * @param locator  Playwright Locator for the target element
   * @param options  Click options
   */
  async click(
    locator: Locator,
    options?: { timeout?: number; force?: boolean }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.CLICKABLE;

    await withRetry(
      async () => {
        this.logger.info(`Clicking: ${locator}`);
        await locator.waitFor({ state: 'visible', timeout });
        await locator.click({ force: options?.force, timeout });
      },
      {
        maxAttempts: Timeouts.RETRY.DEFAULT_ATTEMPTS,
        baseDelay: Timeouts.RETRY.BASE_DELAY,
        operationName: `click ${locator}`,
      }
    );
  }

  /**
   * Fill a text input with retry logic.
   * Clears existing content before filling.
   * 
   * @param locator Playwright Locator for the input element
   * @param text    Text to fill
   * @param options Fill options
   */
  async fill(
    locator: Locator,
    text: string,
    options?: { timeout?: number; clearFirst?: boolean }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.VISIBLE;
    const clearFirst = options?.clearFirst ?? true;

    await withRetry(
      async () => {
        this.logger.info(`Filling: ${locator} with "${text.substring(0, 20)}..."`);
        await locator.waitFor({ state: 'visible', timeout });
        if (clearFirst) {
          await locator.clear({ timeout });
        }
        await locator.fill(text, { timeout });
      },
      {
        maxAttempts: Timeouts.RETRY.DEFAULT_ATTEMPTS,
        baseDelay: Timeouts.RETRY.BASE_DELAY,
        operationName: `fill ${locator}`,
      }
    );
  }

  /**
   * Select an option from a dropdown by value.
   * 
   * @param locator Playwright Locator for the select element
   * @param value   Option value to select
   * @param options Select options
   */
  async selectOption(
    locator: Locator,
    value: string,
    options?: { timeout?: number }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.VISIBLE;

    await withRetry(
      async () => {
        this.logger.info(`Selecting option "${value}" in: ${locator}`);
        await locator.waitFor({ state: 'visible', timeout });
        await locator.selectOption(value, { timeout });
      },
      {
        maxAttempts: Timeouts.RETRY.DEFAULT_ATTEMPTS,
        baseDelay: Timeouts.RETRY.BASE_DELAY,
        operationName: `selectOption ${locator}`,
      }
    );
  }

  /**
   * Get text content of an element.
   * 
   * @param locator Playwright Locator for the element
   * @param options Options
   * @returns Text content of the element
   */
  async getText(
    locator: Locator,
    options?: { timeout?: number }
  ): Promise<string> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.VISIBLE;

    return await withRetry(
      async () => {
        await locator.waitFor({ state: 'visible', timeout });
        const text = await locator.textContent({ timeout });
        return text?.trim() ?? '';
      },
      {
        maxAttempts: Timeouts.RETRY.DEFAULT_ATTEMPTS,
        baseDelay: Timeouts.RETRY.BASE_DELAY,
        operationName: `getText ${locator}`,
      }
    );
  }

  // ─── Wait Utilities ──────────────────────────────────────

  /**
   * Wait for an element to be visible on the page.
   * 
   * @param locator Playwright Locator for the element
   * @param options Wait options
   */
  async waitForVisible(
    locator: Locator,
    options?: { timeout?: number }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.VISIBLE;
    this.logger.info(`Waiting for visible: ${locator}`);
    await locator.waitFor({ state: 'visible', timeout });
  }

  /**
   * Wait for an element to be hidden or detached.
   * 
   * @param locator Playwright Locator for the element
   * @param options Wait options
   */
  async waitForHidden(
    locator: Locator,
    options?: { timeout?: number }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.ELEMENT.DETACHED;
    this.logger.info(`Waiting for hidden: ${locator}`);
    await locator.waitFor({ state: 'hidden', timeout });
  }

  /**
   * Wait for a URL pattern to match.
   * 
   * @param urlPattern String or RegExp to match against the URL
   * @param options    Wait options
   */
  async waitForUrl(
    urlPattern: string | RegExp,
    options?: { timeout?: number }
  ): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.NAVIGATION.POST_ACTION;
    this.logger.info(`Waiting for URL: ${urlPattern}`);
    await this.page.waitForURL(urlPattern, { timeout });
  }

  /**
   * Wait for network to be idle (no pending requests).
   * 
   * @param options Wait options
   */
  async waitForNetworkIdle(options?: { timeout?: number }): Promise<void> {
    const timeout = options?.timeout ?? Timeouts.NAVIGATION.NETWORK_IDLE;
    this.logger.info('Waiting for network idle');
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  // ─── Utility Methods ────────────────────────────────────

  /**
   * Check if an element is visible on the page.
   * 
   * @param locator Playwright Locator for the element
   * @returns true if the element is visible
   */
  async isVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ 
        state: 'visible', 
        timeout: Timeouts.ELEMENT.POLL_SHORT 
      });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get the current page URL.
   */
  getCurrentUrl(): string {
    return this.page.url();
  }

  /**
   * Get the current page title.
   */
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  /**
   * Take a screenshot and attach to Allure report.
   * 
   * @param name Screenshot name for the report
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    this.logger.info(`Taking screenshot: ${name}`);
    return await this.page.screenshot({ 
      fullPage: true,
      timeout: Timeouts.ELEMENT.VISIBLE,
    });
  }
}
