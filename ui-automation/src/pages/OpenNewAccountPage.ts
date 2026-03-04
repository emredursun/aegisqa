import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Open New Account Page Object
 * 
 * Represents the ParaBank Open New Account page.
 * Handles account creation for checking and savings accounts.
 * 
 * @extends BasePage
 */
export class OpenNewAccountPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly accountTypeSelect: Locator;
  private readonly fromAccountSelect: Locator;
  private readonly openAccountButton: Locator;
  private readonly resultTitle: Locator;
  private readonly newAccountId: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.accountTypeSelect = page.locator('#type');
    this.fromAccountSelect = page.locator('#fromAccountId');
    this.openAccountButton = page.locator('input[value="Open New Account"]');
    this.resultTitle = page.locator('#openAccountResult h1');
    this.newAccountId = page.locator('#newAccountId');
    this.errorMessage = page.locator('#openAccountError');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Open a new checking account.
   * 
   * @param fromAccount Source account ID for initial deposit (optional)
   */
  async openCheckingAccount(fromAccount?: string): Promise<void> {
    await this.openAccount('CHECKING', fromAccount);
  }

  /**
   * Open a new savings account.
   * 
   * @param fromAccount Source account ID for initial deposit (optional)
   */
  async openSavingsAccount(fromAccount?: string): Promise<void> {
    await this.openAccount('SAVINGS', fromAccount);
  }

  /**
   * Open a new account with specified type.
   * 
   * @param type        Account type: 'CHECKING' (0) or 'SAVINGS' (1)
   * @param fromAccount Source account ID for initial deposit (optional)
   */
  async openAccount(type: 'CHECKING' | 'SAVINGS', fromAccount?: string): Promise<void> {
    const typeValue = type === 'CHECKING' ? '0' : '1';
    
    this.logger.info(`Opening new ${type} account`);
    await this.waitForVisible(this.accountTypeSelect);
    await this.selectOption(this.accountTypeSelect, typeValue);

    // Wait for the from account dropdown to populate
    await this.page.waitForTimeout(500);

    if (fromAccount) {
      await this.selectOption(this.fromAccountSelect, fromAccount);
    }

    await this.click(this.openAccountButton);
    await this.waitForNavigation();
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the result title after account creation.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Get the newly created account ID.
   * 
   * @returns Account ID as string
   */
  async getNewAccountId(): Promise<string> {
    return await this.getText(this.newAccountId);
  }

  /**
   * Check if account creation was successful.
   */
  async isAccountCreated(): Promise<boolean> {
    const title = await this.getResultTitle();
    return title.includes('Account Opened');
  }

  /**
   * Check if an error occurred during account creation.
   */
  async hasError(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  /**
   * Get the error message if account creation failed.
   */
  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }

  /**
   * Get available "from" account options.
   */
  async getFromAccountOptions(): Promise<string[]> {
    await this.waitForVisible(this.fromAccountSelect);
    const options = this.fromAccountSelect.locator('option');
    const values: string[] = [];
    const count = await options.count();
    for (let i = 0; i < count; i++) {
      const value = await options.nth(i).getAttribute('value');
      if (value) values.push(value);
    }
    return values;
  }
}
