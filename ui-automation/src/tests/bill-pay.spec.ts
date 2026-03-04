import { test, expect, TEST_USER } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

/**
 * Bill Pay Tests
 * 
 * Test suite for ParaBank bill payment functionality.
 * Covers successful payments, form validation, and payee management.
 * 
 * @group ui
 * @group bill-pay
 */
test.describe('Bill Pay', () => {
  const testPayee = {
    name: 'Electric Company',
    address: '123 Power Ave',
    city: 'Springfield',
    state: 'IL',
    zipCode: '62704',
    phone: '555-0100',
    accountNumber: '54321',
  };

  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('ParaBank UI');
    await allure.feature('Bill Pay');

    await loginPage.navigateTo('/parabank/index.htm');
    await loginPage.login(TEST_USER.username, TEST_USER.password);
  });

  test('should display bill pay form with all required fields', async ({ billPayPage }) => {
    await allure.story('Page Layout');
    await allure.severity('normal');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    const accounts = await billPayPage.getFromAccountOptions();
    expect(accounts.length).toBeGreaterThanOrEqual(1);
  });

  test('should pay bill successfully with valid payee info', async ({ billPayPage }) => {
    await allure.story('Successful Payment');
    await allure.severity('critical');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    await billPayPage.payBill(testPayee, '100.00');
    
    const isSuccessful = await billPayPage.isPaymentSuccessful();
    expect(isSuccessful).toBe(true);

    const resultTitle = await billPayPage.getResultTitle();
    expect(resultTitle).toContain('Bill Payment Complete');
  });

  test('should show payment details in confirmation', async ({ billPayPage }) => {
    await allure.story('Payment Confirmation');
    await allure.severity('normal');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    await billPayPage.payBill(testPayee, '250.75');
    
    const resultMessage = await billPayPage.getResultMessage();
    expect(resultMessage).toBeTruthy();
  });

  test('should validate required fields on empty submission', async ({ billPayPage, page }) => {
    await allure.story('Form Validation');
    await allure.severity('normal');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    // Click send payment without filling any fields
    await page.locator('input[value="Send Payment"]').click();
    
    const errors = await billPayPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });

  test('should pay bill with minimum amount', async ({ billPayPage }) => {
    await allure.story('Edge Cases');
    await allure.severity('normal');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    await billPayPage.payBill(testPayee, '0.01');
    
    const isSuccessful = await billPayPage.isPaymentSuccessful();
    expect(isSuccessful).toBe(true);
  });

  test('should select different source accounts', async ({ billPayPage }) => {
    await allure.story('Account Selection');
    await allure.severity('normal');

    await billPayPage.navigateTo('/parabank/billpay.htm');
    
    const accounts = await billPayPage.getFromAccountOptions();
    expect(accounts.length).toBeGreaterThanOrEqual(1);

    // If multiple accounts exist, test selection
    if (accounts.length > 1) {
      await billPayPage.payBill(testPayee, '50.00', accounts[1]);
      const isSuccessful = await billPayPage.isPaymentSuccessful();
      expect(isSuccessful).toBe(true);
    }
  });
});
