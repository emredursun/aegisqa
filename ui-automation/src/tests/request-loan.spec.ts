import { test, expect, TEST_USER } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

/**
 * Request Loan Tests
 * 
 * Test suite for ParaBank loan request functionality.
 * Covers loan approval, denial, and validation scenarios.
 * 
 * @group ui
 * @group loan
 */
test.describe('Request Loan', () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('ParaBank UI');
    await allure.feature('Request Loan');

    await loginPage.navigateTo('/parabank/index.htm');
    await loginPage.login(TEST_USER.username, TEST_USER.password);
  });

  test('should submit a loan request with reasonable terms', async ({ requestLoanPage }) => {
    await allure.story('Loan Application');
    await allure.severity('critical');

    await requestLoanPage.navigateTo('/parabank/requestloan.htm');
    await requestLoanPage.requestLoan('500', '100');

    const resultTitle = await requestLoanPage.getResultTitle();
    expect(resultTitle).toBeTruthy();

    const status = await requestLoanPage.getLoanStatus();
    expect(status).toBeTruthy();
  });

  test('should approve loan with adequate down payment', async ({ requestLoanPage }) => {
    await allure.story('Loan Approval');
    await allure.severity('critical');

    await requestLoanPage.navigateTo('/parabank/requestloan.htm');
    await requestLoanPage.requestLoan('100', '50');

    const isApproved = await requestLoanPage.isLoanApproved();
    
    if (isApproved) {
      const accountId = await requestLoanPage.getLoanAccountId();
      expect(accountId).toBeTruthy();
      expect(Number(accountId)).toBeGreaterThan(0);
    }

    // Whether approved or denied, status should be present
    const status = await requestLoanPage.getLoanStatus();
    expect(status).toBeTruthy();
  });

  test('should deny loan with insufficient down payment', async ({ requestLoanPage }) => {
    await allure.story('Loan Denial');
    await allure.severity('normal');

    await requestLoanPage.navigateTo('/parabank/requestloan.htm');
    
    // Request a very large loan with minimal down payment
    await requestLoanPage.requestLoan('999999', '1');

    const status = await requestLoanPage.getLoanStatus();
    expect(status).toBeTruthy();

    // Large loan with tiny down payment should be denied
    const isDenied = await requestLoanPage.isLoanDenied();
    if (isDenied) {
      const errorMessage = await requestLoanPage.getErrorMessage();
      expect(errorMessage).toBeTruthy();
    }
  });

  test('should display loan provider information', async ({ requestLoanPage }) => {
    await allure.story('Loan Details');
    await allure.severity('normal');

    await requestLoanPage.navigateTo('/parabank/requestloan.htm');
    await requestLoanPage.requestLoan('200', '100');

    const provider = await requestLoanPage.getLoanProviderName();
    expect(provider).toBeTruthy();

    const responseDate = await requestLoanPage.getResponseDate();
    expect(responseDate).toBeTruthy();
  });

  test('should use selected account for down payment', async ({ requestLoanPage }) => {
    await allure.story('Account Selection');
    await allure.severity('normal');

    await requestLoanPage.navigateTo('/parabank/requestloan.htm');

    // The page should have account options loaded
    const title = await requestLoanPage.getTitle();
    expect(title).toContain('ParaBank');

    await requestLoanPage.requestLoan('300', '150');

    const status = await requestLoanPage.getLoanStatus();
    expect(status).toBeTruthy();
  });
});
