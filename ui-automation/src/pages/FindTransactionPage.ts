import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Find Transactions Page Object
 * 
 * Represents the ParaBank Find Transactions page.
 * Supports searching transactions by ID, date, date range, and amount.
 * 
 * @extends BasePage
 */
export class FindTransactionPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly accountSelect: Locator;
  private readonly transactionIdInput: Locator;
  private readonly findByIdButton: Locator;
  private readonly dateInput: Locator;
  private readonly findByDateButton: Locator;
  private readonly fromDateInput: Locator;
  private readonly toDateInput: Locator;
  private readonly findByDateRangeButton: Locator;
  private readonly amountInput: Locator;
  private readonly findByAmountButton: Locator;
  private readonly resultTable: Locator;
  private readonly resultRows: Locator;
  private readonly resultTitle: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.accountSelect = page.locator('#accountId');
    this.transactionIdInput = page.locator('#transactionId');
    this.findByIdButton = page.locator('#findByTransactionId');
    this.dateInput = page.locator('#transactionDate');
    this.findByDateButton = page.locator('#findByDate');
    this.fromDateInput = page.locator('#fromDate');
    this.toDateInput = page.locator('#toDate');
    this.findByDateRangeButton = page.locator('#findByDateRange');
    this.amountInput = page.locator('#amount');
    this.findByAmountButton = page.locator('#findByAmount');
    this.resultTable = page.locator('#transactionTable');
    this.resultRows = page.locator('#transactionTable tbody tr');
    this.resultTitle = page.locator('#rightPanel h1');
    this.errorMessage = page.locator('#rightPanel .error, #rightPanel p.error');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Select an account to search transactions in.
   * 
   * @param accountId Account ID to select
   */
  async selectAccount(accountId: string): Promise<void> {
    this.logger.info(`Selecting account: ${accountId}`);
    await this.selectOption(this.accountSelect, accountId);
  }

  /**
   * Find a transaction by its ID.
   * 
   * @param transactionId Transaction ID to search for
   */
  async findByTransactionId(transactionId: string): Promise<void> {
    this.logger.info(`Finding transaction by ID: ${transactionId}`);
    await this.fill(this.transactionIdInput, transactionId);
    await this.click(this.findByIdButton);
    await this.waitForNavigation();
  }

  /**
   * Find transactions by a specific date.
   * 
   * @param date Date string in MM-DD-YYYY format
   */
  async findByDate(date: string): Promise<void> {
    this.logger.info(`Finding transactions by date: ${date}`);
    await this.fill(this.dateInput, date);
    await this.click(this.findByDateButton);
    await this.waitForNavigation();
  }

  /**
   * Find transactions within a date range.
   * 
   * @param fromDate Start date in MM-DD-YYYY format
   * @param toDate   End date in MM-DD-YYYY format
   */
  async findByDateRange(fromDate: string, toDate: string): Promise<void> {
    this.logger.info(`Finding transactions from ${fromDate} to ${toDate}`);
    await this.fill(this.fromDateInput, fromDate);
    await this.fill(this.toDateInput, toDate);
    await this.click(this.findByDateRangeButton);
    await this.waitForNavigation();
  }

  /**
   * Find transactions by amount.
   * 
   * @param amount Transaction amount to search for
   */
  async findByAmount(amount: string): Promise<void> {
    this.logger.info(`Finding transactions by amount: $${amount}`);
    await this.fill(this.amountInput, amount);
    await this.click(this.findByAmountButton);
    await this.waitForNavigation();
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the number of transaction results.
   */
  async getResultCount(): Promise<number> {
    try {
      await this.waitForVisible(this.resultTable);
      return await this.resultRows.count();
    } catch {
      return 0;
    }
  }

  /**
   * Check if results are displayed.
   */
  async hasResults(): Promise<boolean> {
    return await this.isVisible(this.resultTable);
  }

  /**
   * Get the result page title.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Check if an error message is displayed.
   */
  async hasError(): Promise<boolean> {
    return await this.isVisible(this.errorMessage);
  }

  /**
   * Get the error message text.
   */
  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }
}
