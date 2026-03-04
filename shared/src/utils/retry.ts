/**
 * AegisQA Retry Utility
 * 
 * Provides robust retry mechanisms for handling transient failures
 * in UI and API test automation.
 * 
 * @module RetryUtils
 */

/**
 * Options for retry behavior
 */
export interface RetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  maxRetries: number;
  /** Delay between retries in ms (default: 1000) */
  delayMs: number;
  /** Multiplier for exponential backoff (default: 1.5) */
  backoffMultiplier: number;
  /** Function to determine if error is retryable (default: all errors) */
  isRetryable?: (error: Error) => boolean;
  /** Callback invoked on each retry attempt */
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  delayMs: 1000,
  backoffMultiplier: 1.5,
};

/**
 * Execute an async function with retry logic and exponential backoff
 * 
 * @example
 * ```typescript
 * const result = await withRetry(
 *   () => apiClient.getAccount(accountId),
 *   { maxRetries: 3, delayMs: 500 }
 * );
 * ```
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options?: Partial<RetryOptions>,
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | undefined;
  let currentDelay = opts.delayMs;

  for (let attempt = 1; attempt <= opts.maxRetries + 1; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Check if we should retry
      if (attempt > opts.maxRetries) break;
      if (opts.isRetryable && !opts.isRetryable(lastError)) break;

      // Notify retry callback
      if (opts.onRetry) {
        opts.onRetry(attempt, lastError);
      }

      // Wait with exponential backoff
      await sleep(currentDelay);
      currentDelay = Math.floor(currentDelay * opts.backoffMultiplier);
    }
  }

  throw new RetryExhaustedError(
    `All ${opts.maxRetries + 1} attempts failed`,
    lastError!,
    opts.maxRetries + 1,
  );
}

/**
 * Wait for a condition to become true with timeout
 * 
 * @example
 * ```typescript
 * await waitForCondition(
 *   () => page.isVisible('.success-message'),
 *   { timeoutMs: 10000, pollIntervalMs: 500 }
 * );
 * ```
 */
export async function waitForCondition(
  condition: () => Promise<boolean>,
  options?: {
    timeoutMs?: number;
    pollIntervalMs?: number;
    message?: string;
  },
): Promise<void> {
  const timeoutMs = options?.timeoutMs ?? 10000;
  const pollIntervalMs = options?.pollIntervalMs ?? 500;
  const message = options?.message ?? 'Condition not met';
  const startTime = Date.now();

  while (Date.now() - startTime < timeoutMs) {
    if (await condition()) return;
    await sleep(pollIntervalMs);
  }

  throw new TimeoutError(
    `${message} (waited ${timeoutMs}ms)`,
    timeoutMs,
  );
}

// ============================================
// Custom Error Classes
// ============================================

/**
 * Error thrown when all retry attempts are exhausted
 */
export class RetryExhaustedError extends Error {
  public readonly lastError: Error;
  public readonly attempts: number;

  constructor(message: string, lastError: Error, attempts: number) {
    super(`${message}: ${lastError.message}`);
    this.name = 'RetryExhaustedError';
    this.lastError = lastError;
    this.attempts = attempts;
  }
}

/**
 * Error thrown when a timeout is exceeded
 */
export class TimeoutError extends Error {
  public readonly timeoutMs: number;

  constructor(message: string, timeoutMs: number) {
    super(message);
    this.name = 'TimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

/**
 * Error thrown for element interaction failures with context
 */
export class ElementInteractionError extends Error {
  public readonly selector: string;
  public readonly action: string;
  public readonly originalError: Error;

  constructor(action: string, selector: string, originalError: Error) {
    super(`Failed to ${action} element [${selector}]: ${originalError.message}`);
    this.name = 'ElementInteractionError';
    this.selector = selector;
    this.action = action;
    this.originalError = originalError;
  }
}

// ============================================
// Helpers
// ============================================

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
