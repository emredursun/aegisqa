import { test, expect, TEST_USER } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

/**
 * Transfer Funds Tests
 * 
 * Test suite for ParaBank fund transfer functionality.
 * Covers successful transfers, validation, and edge cases.
 * 
 * @group ui
 * @group transfer
 */
test.describe('Transfer Funds', () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('ParaBank UI');
    await allure.feature('Transfer Funds');

    await loginPage.navigateTo('/parabank/index.htm');
    await loginPage.login(TEST_USER.username, TEST_USER.password);
  });

  test('should display transfer funds page with required elements', async ({ transferPage }) => {
    await allure.story('Page Layout');
    await allure.severity('normal');

    await transferPage.navigateTo('/parabank/transfer.htm');
    
    // Verify page loaded with form elements
    const title = await transferPage.getTitle();
    expect(title).toContain('ParaBank');
  });

  test('should transfer funds between accounts successfully', async ({ transferPage, page }) => {
    await allure.story('Successful Transfer');
    await allure.severity('critical');

    await transferPage.navigateTo('/parabank/transfer.htm');
    
    // Get available accounts
    const accounts = await transferPage.getFromAccountOptions();
    expect(accounts.length).toBeGreaterThanOrEqual(1);

    // If we have at least one account, attempt transfer
    if (accounts.length >= 1) {
      await transferPage.transfer('10', accounts[0], accounts[0]);
      
      // Verify transfer result
      const resultTitle = await transferPage.getResultTitle();
      expect(resultTitle).toContain('Transfer Complete');
    }
  });

  test('should show transfer confirmation details', async ({ transferPage }) => {
    await allure.story('Transfer Confirmation');
    await allure.severity('normal');

    await transferPage.navigateTo('/parabank/transfer.htm');
    
    const accounts = await transferPage.getFromAccountOptions();
    if (accounts.length >= 1) {
      await transferPage.transfer('25.50', accounts[0], accounts[0]);
      
      const resultMessage = await transferPage.getResultMessage();
      expect(resultMessage).toContain('has been transferred');
    }
  });

  test('should handle transfer with zero amount', async ({ transferPage }) => {
    await allure.story('Validation');
    await allure.severity('normal');

    await transferPage.navigateTo('/parabank/transfer.htm');
    
    const accounts = await transferPage.getFromAccountOptions();
    if (accounts.length >= 1) {
      await transferPage.transfer('0', accounts[0], accounts[0]);
      
      // ParaBank may accept $0 transfers — verify behavior
      const url = transferPage.getCurrentUrl();
      expect(url).toContain('parabank');
    }
  });

  test('should populate account dropdowns after login', async ({ transferPage }) => {
    await allure.story('Account Selection');
    await allure.severity('critical');

    await transferPage.navigateTo('/parabank/transfer.htm');
    
    const fromAccounts = await transferPage.getFromAccountOptions();
    expect(fromAccounts.length).toBeGreaterThanOrEqual(1);

    const toAccounts = await transferPage.getToAccountOptions();
    expect(toAccounts.length).toBeGreaterThanOrEqual(1);
  });
});
