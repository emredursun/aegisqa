/**
 * AegisQA Shared Module
 * 
 * Re-exports all shared utilities, types, and configuration.
 * 
 * IMPORTANT: `test-data-factory` is the canonical source for all test data.
 * `user-factory` is deprecated and re-exports from `test-data-factory`.
 */

// Configuration
export { config, loadConfig } from './config/index.js';
export type { 
  Config, 
  Environment, 
  ParaBankConfig, 
  DatabaseConfig, 
  AIConfig, 
  TestConfig 
} from './config/index.js';

// Constants
export { 
  TEST_USERS, 
  API_ENDPOINTS, 
  UI_ROUTES, 
  ACCOUNT_TYPES, 
  TRANSACTION_TYPES,
  HTTP_STATUS,
  TIMEOUTS 
} from './constants/index.js';

// Types
export type {
  Customer,
  Address,
  Account,
  AccountType,
  Transaction,
  TransactionType,
  LoanRequest,
  LoanResponse,
  TransferRequest,
  ApiResponse,
  ApiError,
  TestUser as SharedTestUser,
  TestMetadata,
  TestStatus,
  GeneratedScenario,
  TestAnalysis,
  CoverageInfo,
} from './types/index.js';

// Fixtures & Test Data Factory (canonical source)
export {
  createTestUser,
  createAdminUser,
  createTestAccount,
  createSavingsAccount,
  createTestTransfer,
  createTestLoan,
  createTestBillPayment,
  PARABANK_USERS,
} from './fixtures/test-data-factory';
export type {
  TestUser,
  TestAccount,
  TestTransfer,
  TestLoan,
  TestBillPayment,
  ParaBankUserKey,
} from './fixtures/test-data-factory';

// NOTE: user-factory is deprecated — do NOT add `export * from './fixtures/user-factory'`

// Utilities
export * from './utils/logger';
export * from './utils/retry';

// Test Data Cleanup
export {
  TestDataCleanup,
  globalCleanup,
} from './utils/test-data-cleanup';
export type {
  TrackedResource,
  CleanupSummary,
} from './utils/test-data-cleanup';
