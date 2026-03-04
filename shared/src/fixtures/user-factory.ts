/**
 * @deprecated This file is superseded by `test-data-factory.ts`.
 * All user creation functionality has been consolidated there.
 * 
 * This file is kept only for backward compatibility.
 * Import from `test-data-factory.ts` instead:
 * 
 * ```typescript
 * import { createTestUser, createAdminUser } from './test-data-factory';
 * ```
 * 
 * @see test-data-factory.ts
 */

// Re-export from the canonical source to avoid breaking existing imports
export { TestUser, createTestUser, createAdminUser } from './test-data-factory';
