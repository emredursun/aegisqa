import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Bill Pay Page Object
 * 
 * Represents the ParaBank Bill Payment page.
 * Handles payee information entry and bill payment submission.
 * 
 * @extends BasePage
 */
export class BillPayPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly payeeNameInput: Locator;
  private readonly addressInput: Locator;
  private readonly cityInput: Locator;
  private readonly stateInput: Locator;
  private readonly zipCodeInput: Locator;
  private readonly phoneInput: Locator;
  private readonly accountNumberInput: Locator;
  private readonly verifyAccountInput: Locator;
  private readonly amountInput: Locator;
  private readonly fromAccountSelect: Locator;
  private readonly sendPaymentButton: Locator;
  private readonly resultTitle: Locator;
  private readonly resultMessage: Locator;
  private readonly errorMessages: Locator;

  constructor(page: Page) {
    super(page);
    this.payeeNameInput = page.locator('input[name="payee.name"]');
    this.addressInput = page.locator('input[name="payee.address.street"]');
    this.cityInput = page.locator('input[name="payee.address.city"]');
    this.stateInput = page.locator('input[name="payee.address.state"]');
    this.zipCodeInput = page.locator('input[name="payee.address.zipCode"]');
    this.phoneInput = page.locator('input[name="payee.phoneNumber"]');
    this.accountNumberInput = page.locator('input[name="payee.accountNumber"]');
    this.verifyAccountInput = page.locator('input[name="verifyAccount"]');
    this.amountInput = page.locator('input[name="amount"]');
    this.fromAccountSelect = page.locator('select[name="fromAccountId"]');
    this.sendPaymentButton = page.locator('input[value="Send Payment"]');
    this.resultTitle = page.locator('#billpayResult h1');
    this.resultMessage = page.locator('#billpayResult p');
    this.errorMessages = page.locator('.error');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Fill in payee information for bill payment.
   * 
   * @param payee Payee details
   */
  async fillPayeeInfo(payee: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    accountNumber: string;
  }): Promise<void> {
    this.logger.info(`Filling payee info for: ${payee.name}`);
    await this.fill(this.payeeNameInput, payee.name);
    await this.fill(this.addressInput, payee.address);
    await this.fill(this.cityInput, payee.city);
    await this.fill(this.stateInput, payee.state);
    await this.fill(this.zipCodeInput, payee.zipCode);
    await this.fill(this.phoneInput, payee.phone);
    await this.fill(this.accountNumberInput, payee.accountNumber);
    await this.fill(this.verifyAccountInput, payee.accountNumber);
  }

  /**
   * Complete a bill payment with all required fields.
   * 
   * @param payee       Payee details
   * @param amount      Payment amount as string
   * @param fromAccount Source account ID (optional, uses first if not specified)
   */
  async payBill(
    payee: {
      name: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
      phone: string;
      accountNumber: string;
    },
    amount: string,
    fromAccount?: string
  ): Promise<void> {
    await this.fillPayeeInfo(payee);
    await this.fill(this.amountInput, amount);

    if (fromAccount) {
      await this.selectOption(this.fromAccountSelect, fromAccount);
    }

    this.logger.info(`Sending payment of $${amount} to ${payee.name}`);
    await this.click(this.sendPaymentButton);
    await this.waitForNavigation();
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the result title after bill payment.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Get the result message after bill payment.
   */
  async getResultMessage(): Promise<string> {
    return await this.getText(this.resultMessage);
  }

  /**
   * Check if bill payment was successful.
   */
  async isPaymentSuccessful(): Promise<boolean> {
    const title = await this.getResultTitle();
    return title.includes('Bill Payment Complete');
  }

  /**
   * Get validation error messages.
   */
  async getErrorMessages(): Promise<string[]> {
    const errors: string[] = [];
    const count = await this.errorMessages.count();
    for (let i = 0; i < count; i++) {
      const text = await this.errorMessages.nth(i).textContent();
      if (text?.trim()) errors.push(text.trim());
    }
    return errors;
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
