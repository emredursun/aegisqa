/**
 * AegisQA Test Data Factory
 * 
 * Centralized test data generation for all test modules.
 * Uses factory pattern to create isolated, unique test data.
 * 
 * @module TestDataFactory
 */

// ============================================
// User Factory
// ============================================

export interface TestUser {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
}

/**
 * Creates a unique test user with timestamp-based username
 * Ensures test isolation by generating unique data per test run
 */
export const createTestUser = (overrides?: Partial<TestUser>): TestUser => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);

  return {
    username: `testuser_${timestamp}_${random}`,
    password: 'Password123!',
    firstName: 'Test',
    lastName: 'User',
    address: '123 Test St',
    city: 'Test City',
    state: 'CA',
    zipCode: '12345',
    phone: '555-1234',
    ssn: `${100 + (random % 900)}-${10 + (random % 90)}-${1000 + (random % 9000)}`,
    ...overrides,
  };
};

/**
 * Creates an admin test user
 */
export const createAdminUser = (): TestUser => {
  return createTestUser({
    firstName: 'Admin',
    lastName: 'User',
    username: `admin_${Date.now()}`,
  });
};

// ============================================
// Account Factory
// ============================================

export interface TestAccount {
  type: 'CHECKING' | 'SAVINGS';
  initialBalance: number;
}

/**
 * Creates test account data
 */
export const createTestAccount = (overrides?: Partial<TestAccount>): TestAccount => {
  return {
    type: 'CHECKING',
    initialBalance: 1000.00,
    ...overrides,
  };
};

/**
 * Creates a savings account
 */
export const createSavingsAccount = (balance = 5000.00): TestAccount => {
  return createTestAccount({ type: 'SAVINGS', initialBalance: balance });
};

// ============================================
// Transfer Factory
// ============================================

export interface TestTransfer {
  amount: number;
  description?: string;
}

/**
 * Creates test transfer data
 */
export const createTestTransfer = (overrides?: Partial<TestTransfer>): TestTransfer => {
  return {
    amount: 100.00,
    description: `Test transfer ${Date.now()}`,
    ...overrides,
  };
};

// ============================================
// Loan Factory
// ============================================

export interface TestLoan {
  amount: number;
  downPayment: number;
}

/**
 * Creates test loan request data
 */
export const createTestLoan = (overrides?: Partial<TestLoan>): TestLoan => {
  return {
    amount: 5000.00,
    downPayment: 1000.00,
    ...overrides,
  };
};

// ============================================
// Bill Payment Factory
// ============================================

export interface TestBillPayment {
  payeeName: string;
  payeeAddress: string;
  payeeCity: string;
  payeeState: string;
  payeeZipCode: string;
  payeePhone: string;
  accountNumber: string;
  verifyAccount: string;
  amount: number;
}

/**
 * Creates test bill payment data
 */
export const createTestBillPayment = (overrides?: Partial<TestBillPayment>): TestBillPayment => {
  const random = Math.floor(Math.random() * 10000);
  return {
    payeeName: `Test Payee ${random}`,
    payeeAddress: '456 Payment Ave',
    payeeCity: 'Pay City',
    payeeState: 'NY',
    payeeZipCode: '67890',
    payeePhone: '555-5678',
    accountNumber: `${10000 + random}`,
    verifyAccount: `${10000 + random}`,
    amount: 250.00,
    ...overrides,
  };
};

// ============================================
// Predefined Test Users (for ParaBank defaults)
// ============================================

/**
 * ParaBank's default test users
 * These exist in the default ParaBank database
 */
export const PARABANK_USERS = {
  /** Default ParaBank user - always available after DB init */
  JOHN: {
    username: 'john',
    password: 'demo',
    firstName: 'John',
    lastName: 'Smith',
  },
  /** Admin user */
  ADMIN: {
    username: 'admin',
    password: 'admin',
  },
} as const;

/**
 * Type for predefined user keys
 */
export type ParaBankUserKey = keyof typeof PARABANK_USERS;
