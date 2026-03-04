/**
 * AegisQA Centralized Timeout Configuration
 * 
 * All timeout values used across the test automation platform.
 * Values are in milliseconds unless otherwise noted.
 * 
 * ## Design Principles
 * - Single source of truth for all timeout values
 * - Environment-overridable via `AEGISQA_TIMEOUT_MULTIPLIER`
 * - Grouped by concern (navigation, element, API, etc.)
 * 
 * ## Usage
 * ```typescript
 * import { Timeouts } from '@shared/constants/timeouts';
 * 
 * await page.waitForSelector(selector, { timeout: Timeouts.ELEMENT.VISIBLE });
 * await page.goto(url, { timeout: Timeouts.NAVIGATION.PAGE_LOAD });
 * ```
 * 
 * @module Timeouts
 */

// ─── Timeout Multiplier ────────────────────────────────────
// Allows CI/slow environments to scale all timeouts uniformly.
// Set AEGISQA_TIMEOUT_MULTIPLIER=2 to double all timeouts.
const MULTIPLIER = parseFloat(process.env.AEGISQA_TIMEOUT_MULTIPLIER || '1');

/**
 * Apply the global timeout multiplier to a base value.
 * @param baseMs Base timeout in milliseconds
 * @returns Scaled timeout value
 */
function scaled(baseMs: number): number {
  return Math.round(baseMs * MULTIPLIER);
}

// ─── Navigation Timeouts ───────────────────────────────────

export const NAVIGATION = {
  /** Full page load (goto, reload) — 30s base */
  PAGE_LOAD: scaled(30_000),

  /** DOM content loaded event — 15s base */
  DOM_CONTENT_LOADED: scaled(15_000),

  /** Network idle (no requests for 500ms) — 20s base */
  NETWORK_IDLE: scaled(20_000),

  /** Redirect/navigation after form submit — 10s base */
  POST_ACTION: scaled(10_000),
} as const;

// ─── Element Interaction Timeouts ──────────────────────────

export const ELEMENT = {
  /** Wait for element to be visible — 10s base */
  VISIBLE: scaled(10_000),

  /** Wait for element to be clickable/enabled — 10s base */
  CLICKABLE: scaled(10_000),

  /** Wait for element to be attached to DOM — 5s base */
  ATTACHED: scaled(5_000),

  /** Wait for element to detach/disappear — 5s base */
  DETACHED: scaled(5_000),

  /** Wait for element text/value to change — 8s base */
  STATE_CHANGE: scaled(8_000),

  /** Short poll for dynamic content — 3s base */
  POLL_SHORT: scaled(3_000),

  /** Animation/transition completion — 2s base */
  ANIMATION: scaled(2_000),
} as const;

// ─── API / Network Timeouts ────────────────────────────────

export const API = {
  /** Standard API request timeout — 30s base */
  REQUEST: scaled(30_000),

  /** Long-running API operations (reports, exports) — 60s base */
  LONG_RUNNING: scaled(60_000),

  /** Health check endpoint timeout — 5s base */
  HEALTH_CHECK: scaled(5_000),

  /** File upload timeout — 120s base */
  FILE_UPLOAD: scaled(120_000),

  /** Connection establishment — 10s base */
  CONNECT: scaled(10_000),
} as const;

// ─── Database Timeouts ─────────────────────────────────────

export const DATABASE = {
  /** Database connection timeout — 10s base */
  CONNECT: scaled(10_000),

  /** Query execution timeout — 30s base */
  QUERY: scaled(30_000),

  /** Transaction timeout — 60s base */
  TRANSACTION: scaled(60_000),

  /** Connection pool acquire — 5s base */
  POOL_ACQUIRE: scaled(5_000),
} as const;

// ─── Test Runner Timeouts ──────────────────────────────────

export const TEST_RUNNER = {
  /** Individual test case timeout — 60s base */
  TEST_CASE: scaled(60_000),

  /** Test suite (describe block) timeout — 300s base */
  TEST_SUITE: scaled(300_000),

  /** Global setup/teardown — 120s base */
  GLOBAL_SETUP: scaled(120_000),

  /** Before/After each hook — 30s base */
  HOOK: scaled(30_000),

  /** Expect assertion timeout — 10s base */
  EXPECT: scaled(10_000),
} as const;

// ─── Retry Timeouts ────────────────────────────────────────

export const RETRY = {
  /** Base delay between retries — 1s */
  BASE_DELAY: scaled(1_000),

  /** Maximum delay between retries — 10s */
  MAX_DELAY: scaled(10_000),

  /** Maximum total retry duration — 30s */
  MAX_DURATION: scaled(30_000),

  /** Default retry count */
  DEFAULT_ATTEMPTS: 3,

  /** Retry count for flaky operations */
  FLAKY_ATTEMPTS: 5,
} as const;

// ─── Performance Thresholds ────────────────────────────────

export const PERFORMANCE = {
  /** Maximum acceptable page load time — 5s */
  PAGE_LOAD_THRESHOLD: 5_000,

  /** Maximum acceptable API response time — 2s */
  API_RESPONSE_THRESHOLD: 2_000,

  /** Maximum acceptable time to interactive — 3s */
  TTI_THRESHOLD: 3_000,

  /** Maximum acceptable first contentful paint — 1.5s */
  FCP_THRESHOLD: 1_500,
} as const;

// ─── Aggregate Export ──────────────────────────────────────

/**
 * All timeout constants grouped by category.
 * 
 * @example
 * ```typescript
 * import { Timeouts } from '@shared/constants/timeouts';
 * 
 * // Navigation
 * await page.goto(url, { timeout: Timeouts.NAVIGATION.PAGE_LOAD });
 * 
 * // Element interaction
 * await locator.waitFor({ state: 'visible', timeout: Timeouts.ELEMENT.VISIBLE });
 * 
 * // API calls
 * await request.get(url, { timeout: Timeouts.API.REQUEST });
 * 
 * // Test runner config
 * test.setTimeout(Timeouts.TEST_RUNNER.TEST_CASE);
 * ```
 */
export const Timeouts = {
  NAVIGATION,
  ELEMENT,
  API,
  DATABASE,
  TEST_RUNNER,
  RETRY,
  PERFORMANCE,
  /** Current multiplier value (for logging/debugging) */
  MULTIPLIER,
  /** Re-scale a custom timeout with the global multiplier */
  scaled,
} as const;

export default Timeouts;
