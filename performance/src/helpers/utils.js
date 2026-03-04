/**
 * AegisQA — Shared Performance Test Utilities
 *
 * Provides reusable helper functions, custom metrics,
 * and common configuration for all k6 test scenarios.
 *
 * @module helpers
 */

import { Counter, Rate, Trend, Gauge } from 'k6/metrics';

// ═══════════════════════════════════════════════════════════
//  CUSTOM METRICS
// ═══════════════════════════════════════════════════════════

/** Tracks successful login operations */
export const loginSuccessRate = new Rate('login_success_rate');

/** Tracks successful account lookup operations */
export const accountLookupDuration = new Trend('account_lookup_duration', true);

/** Tracks successful transfer operations */
export const transferSuccessRate = new Rate('transfer_success_rate');

/** Tracks API error count by type */
export const apiErrors = new Counter('api_errors');

/** Tracks concurrent active virtual users */
export const activeVUs = new Gauge('active_vus');

/** Tracks successful transaction lookups */
export const transactionLookupDuration = new Trend('transaction_lookup_duration', true);

/** Tracks end-to-end scenario duration */
export const scenarioDuration = new Trend('scenario_duration', true);

// ═══════════════════════════════════════════════════════════
//  CONFIGURATION
// ═══════════════════════════════════════════════════════════

/**
 * Base URL for ParaBank API.
 * Override via K6_PARABANK_URL environment variable.
 */
export const BASE_URL = __ENV.PARABANK_URL || 'http://localhost:8080/parabank/services';

/**
 * Base URL for ParaBank Web UI.
 */
export const WEB_URL = __ENV.PARABANK_WEB_URL || 'http://localhost:8080/parabank';

/**
 * Default test user credentials.
 */
export const TEST_USER = {
  username: __ENV.TEST_USERNAME || 'john',
  password: __ENV.TEST_PASSWORD || 'demo',
  customerId: parseInt(__ENV.TEST_CUSTOMER_ID || '12212'),
  accountId: parseInt(__ENV.TEST_ACCOUNT_ID || '13344'),
};

// ═══════════════════════════════════════════════════════════
//  HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════

/**
 * Standard JSON request headers for ParaBank API.
 */
export function jsonHeaders() {
  return {
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    },
  };
}

/**
 * Generate a random amount between min and max.
 */
export function randomAmount(min = 1, max = 500) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

/**
 * Generate a random integer between min and max.
 */
export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Sleep for a random duration between min and max seconds.
 * Simulates realistic user think time.
 */
export function thinkTime(minSeconds = 1, maxSeconds = 3) {
  const duration = Math.random() * (maxSeconds - minSeconds) + minSeconds;
  return duration;
}

/**
 * Check if an HTTP response is successful.
 */
export function isSuccess(response) {
  return response.status >= 200 && response.status < 300;
}

/**
 * Log a performance metric with context.
 */
export function logMetric(name, value, unit = 'ms') {
  console.log(`[PERF] ${name}: ${value}${unit}`);
}
