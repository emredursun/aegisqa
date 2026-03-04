/**
 * AegisQA Test Data Cleanup Utility
 * 
 * Provides mechanisms to clean up test data created during test runs.
 * Ensures test isolation by tracking and removing created resources.
 * 
 * ## Usage
 * ```typescript
 * const cleanup = new TestDataCleanup();
 * 
 * // Register resources for cleanup
 * cleanup.track('account', accountId);
 * cleanup.track('user', userId);
 * 
 * // After tests, clean up all tracked resources
 * await cleanup.cleanAll();
 * ```
 * 
 * @module TestDataCleanup
 */

export interface TrackedResource {
  type: string;
  id: string | number;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

/**
 * Test Data Cleanup Manager
 * 
 * Tracks resources created during tests and provides
 * cleanup methods to remove them after test execution.
 */
export class TestDataCleanup {
  private trackedResources: TrackedResource[] = [];
  private cleanupHandlers: Map<string, (id: string | number) => Promise<void>> = new Map();

  /**
   * Register a cleanup handler for a resource type.
   * 
   * @param type    Resource type (e.g., 'account', 'user')
   * @param handler Async function to delete the resource by ID
   */
  registerHandler(type: string, handler: (id: string | number) => Promise<void>): void {
    this.cleanupHandlers.set(type, handler);
  }

  /**
   * Track a resource for later cleanup.
   * 
   * @param type     Resource type
   * @param id       Resource identifier
   * @param metadata Optional metadata for debugging
   */
  track(type: string, id: string | number, metadata?: Record<string, unknown>): void {
    this.trackedResources.push({
      type,
      id,
      createdAt: new Date(),
      metadata,
    });
  }

  /**
   * Clean up all tracked resources in reverse order (LIFO).
   * Resources are cleaned in reverse creation order to handle dependencies.
   * 
   * @param options Cleanup options
   * @returns Summary of cleanup results
   */
  async cleanAll(options?: { 
    continueOnError?: boolean; 
    verbose?: boolean;
  }): Promise<CleanupSummary> {
    const continueOnError = options?.continueOnError ?? true;
    const verbose = options?.verbose ?? false;

    const summary: CleanupSummary = {
      total: this.trackedResources.length,
      cleaned: 0,
      failed: 0,
      skipped: 0,
      errors: [],
    };

    // Clean in reverse order (LIFO) to handle dependencies
    const resources = [...this.trackedResources].reverse();

    for (const resource of resources) {
      const handler = this.cleanupHandlers.get(resource.type);
      
      if (!handler) {
        if (verbose) {
          console.warn(`[Cleanup] No handler for type "${resource.type}" — skipping ${resource.id}`);
        }
        summary.skipped++;
        continue;
      }

      try {
        if (verbose) {
          console.log(`[Cleanup] Removing ${resource.type}:${resource.id}...`);
        }
        await handler(resource.id);
        summary.cleaned++;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        summary.failed++;
        summary.errors.push({
          resource,
          error: errorMessage,
        });

        if (verbose) {
          console.error(`[Cleanup] Failed to remove ${resource.type}:${resource.id}: ${errorMessage}`);
        }

        if (!continueOnError) {
          throw error;
        }
      }
    }

    // Clear tracked resources after cleanup
    this.trackedResources = [];

    if (verbose) {
      console.log(`[Cleanup] Summary: ${summary.cleaned} cleaned, ${summary.failed} failed, ${summary.skipped} skipped`);
    }

    return summary;
  }

  /**
   * Get the number of tracked resources
   */
  get count(): number {
    return this.trackedResources.length;
  }

  /**
   * Get all tracked resources (for debugging)
   */
  getTracked(): ReadonlyArray<TrackedResource> {
    return [...this.trackedResources];
  }

  /**
   * Clear all tracked resources without cleaning them up
   */
  reset(): void {
    this.trackedResources = [];
  }
}

/**
 * Summary of cleanup operation
 */
export interface CleanupSummary {
  total: number;
  cleaned: number;
  failed: number;
  skipped: number;
  errors: Array<{
    resource: TrackedResource;
    error: string;
  }>;
}

/**
 * Global cleanup instance for shared use across test suites
 */
export const globalCleanup = new TestDataCleanup();
