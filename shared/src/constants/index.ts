/**
 * AegisQA Shared Constants
 * 
 * Centralized constants used across all modules.
 */

/**
 * ParaBank test user credentials
 */
export const TEST_USER = {
  username: 'john',
  password: 'demo',
  firstName: 'John',
  lastName: 'Smith',
} as const;

/**
 * ParaBank account types
 */
export const ACCOUNT_TYPES = {
  CHECKING: 0,
  SAVINGS: 1,
  LOAN: 2,
} as const;

/**
 * API endpoint paths (relative to base URL)
 */
export const API_ENDPOINTS = {
  LOGIN: '/bank/login',
  LOGOUT: '/bank/logout',
  CUSTOMERS: '/bank/customers',
  ACCOUNTS: '/bank/accounts',
  TRANSACTIONS: '/bank/transactions',
  TRANSFER: '/bank/transfer',
  BILL_PAY: '/bank/billpay',
  CREATE_ACCOUNT: '/bank/createAccount',
  REQUEST_LOAN: '/bank/requestLoan',
} as const;

/**
 * UI route paths (relative to base URL)
 */
export const UI_ROUTES = {
  HOME: '/parabank/index.htm',
  LOGIN: '/parabank/index.htm',
  REGISTER: '/parabank/register.htm',
  ACCOUNTS_OVERVIEW: '/parabank/overview.htm',
  OPEN_ACCOUNT: '/parabank/openaccount.htm',
  TRANSFER_FUNDS: '/parabank/transfer.htm',
  BILL_PAY: '/parabank/billpay.htm',
  FIND_TRANSACTIONS: '/parabank/findtrans.htm',
  UPDATE_PROFILE: '/parabank/updateprofile.htm',
  REQUEST_LOAN: '/parabank/requestloan.htm',
} as const;

/**
 * HTTP status codes for assertions
 */
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Re-export timeout constants
export { Timeouts, NAVIGATION, ELEMENT, API, DATABASE, TEST_RUNNER, RETRY, PERFORMANCE } from './timeouts';
