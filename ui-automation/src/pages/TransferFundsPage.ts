import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Transfer Funds Page Object
 * 
 * Represents the ParaBank fund transfer page.
 * Handles inter-account fund transfers with amount entry
 * and account selection.
 * 
 * @extends BasePage
 */
export class TransferFundsPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly amountInput: Locator;
  private readonly fromAccountSelect: Locator;
  private readonly toAccountSelect: Locator;
  private readonly transferButton: Locator;
  private readonly resultTitle: Locator;
  private readonly resultMessage: Locator;
  private readonly errorMessage: Locator;
  private readonly transferComplete: Locator;

  constructor(page: Page) {
    super(page);
    this.amountInput = page.locator('#amount');
    this.fromAccountSelect = page.locator('#fromAccountId');
    this.toAccountSelect = page.locator('#toAccountId');
    this.transferButton = page.locator('input[value="Transfer"]');
    this.resultTitle = page.locator('#showResult h1');
    this.resultMessage = page.locator('#showResult p');
    this.errorMessage = page.locator('.error');
    this.transferComplete = page.locator('#showResult');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Perform a complete fund transfer.
   * 
   * @param amount        Transfer amount as string
   * @param fromAccountId Source account ID
   * @param toAccountId   Destination account ID
   */
  async transfer(
    amount: string,
    fromAccountId: string,
    toAccountId: string
  ): Promise<void> {
    this.logger.info(`Transferring $${amount}: ${fromAccountId} → ${toAccountId}`);
    
    await this.fill(this.amountInput, amount);
    await this.selectOption(this.fromAccountSelect, fromAccountId);
    await this.selectOption(this.toAccountSelect, toAccountId);
    await this.click(this.transferButton);
    await this.waitForNavigation();
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the result title after transfer.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Get the result message after transfer.
   */
  async getResultMessage(): Promise<string> {
    return await this.getText(this.resultMessage);
  }

  /**
   * Check if transfer was successful.
   */
  async isTransferSuccessful(): Promise<boolean> {
    return await this.isVisible(this.transferComplete);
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

  /**
   * Get available "to" account options.
   */
  async getToAccountOptions(): Promise<string[]> {
    await this.waitForVisible(this.toAccountSelect);
    const options = this.toAccountSelect.locator('option');
    const values: string[] = [];
    const count = await options.count();
    for (let i = 0; i < count; i++) {
      const value = await options.nth(i).getAttribute('value');
      if (value) values.push(value);
    }
    return values;
  }
}
