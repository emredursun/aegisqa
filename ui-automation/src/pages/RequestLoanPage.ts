import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Request Loan Page Object
 * 
 * Represents the ParaBank Request Loan page.
 * Handles loan application submission and result verification.
 * 
 * @extends BasePage
 */
export class RequestLoanPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly loanAmountInput: Locator;
  private readonly downPaymentInput: Locator;
  private readonly fromAccountSelect: Locator;
  private readonly applyButton: Locator;
  private readonly resultTitle: Locator;
  private readonly loanStatus: Locator;
  private readonly loanAccountId: Locator;
  private readonly errorMessage: Locator;
  private readonly loanProviderName: Locator;
  private readonly loanResponseDate: Locator;

  constructor(page: Page) {
    super(page);
    this.loanAmountInput = page.locator('#amount');
    this.downPaymentInput = page.locator('#downPayment');
    this.fromAccountSelect = page.locator('#fromAccountId');
    this.applyButton = page.locator('input[value="Apply Now"]');
    this.resultTitle = page.locator('#loanRequestApproved h1, #loanRequestDenied h1');
    this.loanStatus = page.locator('#loanStatus');
    this.loanAccountId = page.locator('#newAccountId');
    this.errorMessage = page.locator('#loanRequestDenied p.error');
    this.loanProviderName = page.locator('#loanProviderName');
    this.loanResponseDate = page.locator('#responseDate');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Submit a loan application.
   * 
   * @param loanAmount  Requested loan amount
   * @param downPayment Down payment amount
   * @param fromAccount Source account for down payment (optional)
   */
  async requestLoan(
    loanAmount: string,
    downPayment: string,
    fromAccount?: string
  ): Promise<void> {
    this.logger.info(`Requesting loan: $${loanAmount} with $${downPayment} down`);
    
    await this.fill(this.loanAmountInput, loanAmount);
    await this.fill(this.downPaymentInput, downPayment);

    if (fromAccount) {
      await this.selectOption(this.fromAccountSelect, fromAccount);
    }

    await this.click(this.applyButton);
    await this.waitForNavigation();
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the loan application result title.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Get the loan application status text.
   */
  async getLoanStatus(): Promise<string> {
    return await this.getText(this.loanStatus);
  }

  /**
   * Check if the loan was approved.
   */
  async isLoanApproved(): Promise<boolean> {
    const status = await this.getLoanStatus();
    return status.toLowerCase().includes('approved');
  }

  /**
   * Check if the loan was denied.
   */
  async isLoanDenied(): Promise<boolean> {
    const status = await this.getLoanStatus();
    return status.toLowerCase().includes('denied');
  }

  /**
   * Get the new loan account ID (only available if approved).
   */
  async getLoanAccountId(): Promise<string> {
    return await this.getText(this.loanAccountId);
  }

  /**
   * Get the loan provider name.
   */
  async getLoanProviderName(): Promise<string> {
    return await this.getText(this.loanProviderName);
  }

  /**
   * Get the loan response date.
   */
  async getResponseDate(): Promise<string> {
    return await this.getText(this.loanResponseDate);
  }

  /**
   * Get the error message if loan was denied.
   */
  async getErrorMessage(): Promise<string> {
    return await this.getText(this.errorMessage);
  }
}
