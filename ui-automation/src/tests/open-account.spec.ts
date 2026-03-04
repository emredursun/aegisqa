import { test, expect, TEST_USER } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

/**
 * Open New Account Tests
 * 
 * Test suite for ParaBank new account creation functionality.
 * Covers checking accounts, savings accounts, and validation.
 * 
 * @group ui
 * @group open-account
 */
test.describe('Open New Account', () => {
  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('ParaBank UI');
    await allure.feature('Open New Account');

    await loginPage.navigateTo('/parabank/index.htm');
    await loginPage.login(TEST_USER.username, TEST_USER.password);
  });

  test('should open a new checking account', async ({ openAccountPage }) => {
    await allure.story('Checking Account');
    await allure.severity('critical');

    await openAccountPage.navigateTo('/parabank/openaccount.htm');
    await openAccountPage.openCheckingAccount();

    const isCreated = await openAccountPage.isAccountCreated();
    expect(isCreated).toBe(true);

    const resultTitle = await openAccountPage.getResultTitle();
    expect(resultTitle).toContain('Account Opened');

    const accountId = await openAccountPage.getNewAccountId();
    expect(accountId).toBeTruthy();
    expect(Number(accountId)).toBeGreaterThan(0);
  });

  test('should open a new savings account', async ({ openAccountPage }) => {
    await allure.story('Savings Account');
    await allure.severity('critical');

    await openAccountPage.navigateTo('/parabank/openaccount.htm');
    await openAccountPage.openSavingsAccount();

    const isCreated = await openAccountPage.isAccountCreated();
    expect(isCreated).toBe(true);

    const resultTitle = await openAccountPage.getResultTitle();
    expect(resultTitle).toContain('Account Opened');
  });

  test('should display funding account options', async ({ openAccountPage }) => {
    await allure.story('Account Selection');
    await allure.severity('normal');

    await openAccountPage.navigateTo('/parabank/openaccount.htm');

    const accounts = await openAccountPage.getFromAccountOptions();
    expect(accounts.length).toBeGreaterThanOrEqual(1);
  });

  test('should create account from specific funding source', async ({ openAccountPage }) => {
    await allure.story('Funded Account');
    await allure.severity('normal');

    await openAccountPage.navigateTo('/parabank/openaccount.htm');

    const accounts = await openAccountPage.getFromAccountOptions();
    expect(accounts.length).toBeGreaterThanOrEqual(1);

    await openAccountPage.openCheckingAccount(accounts[0]);

    const isCreated = await openAccountPage.isAccountCreated();
    expect(isCreated).toBe(true);
  });

  test('should show new account ID as clickable link', async ({ openAccountPage, page }) => {
    await allure.story('Account Link');
    await allure.severity('normal');

    await openAccountPage.navigateTo('/parabank/openaccount.htm');
    await openAccountPage.openCheckingAccount();

    const accountId = await openAccountPage.getNewAccountId();
    expect(accountId).toBeTruthy();

    // Click the new account link to verify navigation
    const accountLink = page.locator(`#newAccountId`);
    await accountLink.click();

    // Should navigate to account details
    const url = page.url();
    expect(url).toContain('activity');
  });
});
