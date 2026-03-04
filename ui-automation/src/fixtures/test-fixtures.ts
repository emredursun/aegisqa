/**
 * AegisQA Test Fixtures
 * 
 * Extends Playwright's base test with pre-configured page objects and
 * shared test data. This module is the primary entry point for all
 * UI test files.
 * 
 * ## Architecture
 * 
 * ```
 * Playwright base.test
 *       └── AegisQA test (this file)
 *             ├── loginPage        → LoginPage POM
 *             ├── accountsPage     → AccountsPage POM
 *             ├── transferPage     → TransferFundsPage POM
 *             ├── billPayPage      → BillPayPage POM
 *             ├── openAccountPage  → OpenNewAccountPage POM
 *             ├── requestLoanPage  → RequestLoanPage POM
 *             ├── registerPage     → RegisterPage POM
 *             ├── findTransactionPage → FindTransactionPage POM
 *             └── testData         → TestDataFactory
 * ```
 * 
 * ## Usage
 * 
 * ### Basic test with page objects
 * ```typescript
 * import { test, expect } from '../fixtures/test-fixtures';
 * 
 * test('user can login', async ({ loginPage }) => {
 *   await loginPage.navigate();
 *   await loginPage.login('john', 'demo');
 *   await expect(loginPage.page).toHaveURL(/overview/);
 * });
 * ```
 * 
 * ### Using multiple page objects
 * ```typescript
 * test('user can transfer funds', async ({ loginPage, transferPage, testData }) => {
 *   await loginPage.navigate();
 *   await loginPage.login(testData.validUser.username, testData.validUser.password);
 *   await transferPage.navigate();
 *   await transferPage.transferFunds('100', '13344', '13455');
 * });
 * ```
 * 
 * ### Using test data factory
 * ```typescript
 * test('register new user', async ({ registerPage, testData }) => {
 *   const user = testData.createUser({ prefix: 'reg' });
 *   await registerPage.navigate();
 *   await registerPage.register(user);
 * });
 * ```
 * 
 * ## Fixture Lifecycle
 * 
 * Each fixture is created fresh for every test (test-scoped).
 * Page objects share the same Playwright `page` instance within a test.
 * No state leaks between tests.
 * 
 * @module test-fixtures
 */

import { test as base, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { AccountsPage } from '@pages/AccountsPage';
import { TransferFundsPage } from '@pages/TransferFundsPage';
import { BillPayPage } from '@pages/BillPayPage';
import { OpenNewAccountPage } from '@pages/OpenNewAccountPage';
import { RequestLoanPage } from '@pages/RequestLoanPage';
import { RegisterPage } from '@pages/RegisterPage';
import { FindTransactionPage } from '@pages/FindTransactionPage';
import { TestDataFactory } from '@shared/fixtures/test-data-factory';

/**
 * Custom fixture type definitions.
 * 
 * Each fixture is lazily instantiated — only created when
 * destructured in the test function signature.
 */
type AegisQAFixtures = {
  /** Login page object — handles authentication flows */
  loginPage: LoginPage;

  /** Accounts overview page — displays account list and balances */
  accountsPage: AccountsPage;

  /** Transfer funds page — handles money transfers between accounts */
  transferPage: TransferFundsPage;

  /** Bill payment page — handles bill payment submissions */
  billPayPage: BillPayPage;

  /** Open new account page — handles new checking/savings account creation */
  openAccountPage: OpenNewAccountPage;

  /** Request loan page — handles loan application submissions */
  requestLoanPage: RequestLoanPage;

  /** Registration page — handles new user registration */
  registerPage: RegisterPage;

  /** Find transaction page — handles transaction search by various criteria */
  findTransactionPage: FindTransactionPage;

  /** Test data factory — generates unique, valid test data */
  testData: TestDataFactory;
};

/**
 * Extended Playwright test with AegisQA fixtures.
 * 
 * Import this instead of `@playwright/test` in all test files:
 * ```typescript
 * import { test, expect } from '../fixtures/test-fixtures';
 * ```
 */
export const test = base.extend<AegisQAFixtures>({
  /**
   * Login page fixture.
   * Automatically instantiated with the test's page instance.
   */
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  /**
   * Accounts page fixture.
   * Use after successful login to interact with account overview.
   */
  accountsPage: async ({ page }, use) => {
    await use(new AccountsPage(page));
  },

  /**
   * Transfer funds page fixture.
   * Use to test money transfer functionality between accounts.
   */
  transferPage: async ({ page }, use) => {
    await use(new TransferFundsPage(page));
  },

  /**
   * Bill pay page fixture.
   * Use to test bill payment form submission and validation.
   */
  billPayPage: async ({ page }, use) => {
    await use(new BillPayPage(page));
  },

  /**
   * Open new account page fixture.
   * Use to test new checking/savings account creation flow.
   */
  openAccountPage: async ({ page }, use) => {
    await use(new OpenNewAccountPage(page));
  },

  /**
   * Request loan page fixture.
   * Use to test loan application submission and approval flow.
   */
  requestLoanPage: async ({ page }, use) => {
    await use(new RequestLoanPage(page));
  },

  /**
   * Register page fixture.
   * Use to test new user registration flow.
   */
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  /**
   * Find transaction page fixture.
   * Use to test transaction search by ID, date, date range, or amount.
   */
  findTransactionPage: async ({ page }, use) => {
    await use(new FindTransactionPage(page));
  },

  /**
   * Test data factory fixture.
   * Provides methods to generate unique, valid test data.
   * 
   * @example
   * ```typescript
   * test('example', async ({ testData }) => {
   *   const user = testData.createUser();
   *   const account = testData.createAccount();
   *   const transaction = testData.createTransaction();
   * });
   * ```
   */
  testData: async ({}, use) => {
    await use(new TestDataFactory());
  },
});

export { expect };
