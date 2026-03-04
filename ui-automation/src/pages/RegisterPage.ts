import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Register Page Object
 * 
 * Represents the ParaBank User Registration page.
 * Handles new user sign-up with all required fields.
 * 
 * @extends BasePage
 */
export class RegisterPage extends BasePage {
  // ─── Locators ────────────────────────────────────────────
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly addressInput: Locator;
  private readonly cityInput: Locator;
  private readonly stateInput: Locator;
  private readonly zipCodeInput: Locator;
  private readonly phoneInput: Locator;
  private readonly ssnInput: Locator;
  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly registerButton: Locator;
  private readonly resultTitle: Locator;
  private readonly welcomeMessage: Locator;
  private readonly errorMessages: Locator;
  private readonly registerLink: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('input[id="customer.firstName"]');
    this.lastNameInput = page.locator('input[id="customer.lastName"]');
    this.addressInput = page.locator('input[id="customer.address.street"]');
    this.cityInput = page.locator('input[id="customer.address.city"]');
    this.stateInput = page.locator('input[id="customer.address.state"]');
    this.zipCodeInput = page.locator('input[id="customer.address.zipCode"]');
    this.phoneInput = page.locator('input[id="customer.phoneNumber"]');
    this.ssnInput = page.locator('input[id="customer.ssn"]');
    this.usernameInput = page.locator('input[id="customer.username"]');
    this.passwordInput = page.locator('input[id="customer.password"]');
    this.confirmPasswordInput = page.locator('#repeatedPassword');
    this.registerButton = page.locator('input[value="Register"]');
    this.resultTitle = page.locator('#rightPanel h1');
    this.welcomeMessage = page.locator('#rightPanel p');
    this.errorMessages = page.locator('.error');
    this.registerLink = page.locator('a[href*="register"]');
  }

  // ─── Actions ─────────────────────────────────────────────

  /**
   * Navigate to the registration page via the "Register" link.
   */
  async goToRegister(): Promise<void> {
    this.logger.info('Navigating to registration page');
    await this.click(this.registerLink);
    await this.waitForNavigation();
  }

  /**
   * Fill in all registration fields and submit.
   * 
   * @param userData User registration data
   */
  async register(userData: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
    ssn: string;
    username: string;
    password: string;
  }): Promise<void> {
    this.logger.info(`Registering user: ${userData.username}`);

    await this.fill(this.firstNameInput, userData.firstName);
    await this.fill(this.lastNameInput, userData.lastName);
    await this.fill(this.addressInput, userData.address);
    await this.fill(this.cityInput, userData.city);
    await this.fill(this.stateInput, userData.state);
    await this.fill(this.zipCodeInput, userData.zipCode);
    await this.fill(this.phoneInput, userData.phone);
    await this.fill(this.ssnInput, userData.ssn);
    await this.fill(this.usernameInput, userData.username);
    await this.fill(this.passwordInput, userData.password);
    await this.fill(this.confirmPasswordInput, userData.password);

    await this.click(this.registerButton);
    await this.waitForNavigation();
  }

  /**
   * Attempt to register with mismatched passwords.
   * 
   * @param userData    User data
   * @param confirmPass Different password for confirmation field
   */
  async registerWithMismatchedPasswords(
    userData: {
      firstName: string;
      lastName: string;
      address: string;
      city: string;
      state: string;
      zipCode: string;
      phone: string;
      ssn: string;
      username: string;
      password: string;
    },
    confirmPass: string
  ): Promise<void> {
    this.logger.info(`Registering with mismatched passwords for: ${userData.username}`);

    await this.fill(this.firstNameInput, userData.firstName);
    await this.fill(this.lastNameInput, userData.lastName);
    await this.fill(this.addressInput, userData.address);
    await this.fill(this.cityInput, userData.city);
    await this.fill(this.stateInput, userData.state);
    await this.fill(this.zipCodeInput, userData.zipCode);
    await this.fill(this.phoneInput, userData.phone);
    await this.fill(this.ssnInput, userData.ssn);
    await this.fill(this.usernameInput, userData.username);
    await this.fill(this.passwordInput, userData.password);
    await this.fill(this.confirmPasswordInput, confirmPass);

    await this.click(this.registerButton);
  }

  /**
   * Submit the registration form with empty fields (validation test).
   */
  async submitEmpty(): Promise<void> {
    this.logger.info('Submitting empty registration form');
    await this.click(this.registerButton);
  }

  // ─── Assertions / Getters ────────────────────────────────

  /**
   * Get the result page title.
   */
  async getResultTitle(): Promise<string> {
    return await this.getText(this.resultTitle);
  }

  /**
   * Get the welcome message after successful registration.
   */
  async getWelcomeMessage(): Promise<string> {
    return await this.getText(this.welcomeMessage);
  }

  /**
   * Check if registration was successful.
   */
  async isRegistrationSuccessful(): Promise<boolean> {
    const title = await this.getResultTitle();
    return title.includes('Welcome');
  }

  /**
   * Get all validation error messages.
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
   * Check if validation errors are displayed.
   */
  async hasErrors(): Promise<boolean> {
    return (await this.errorMessages.count()) > 0;
  }
}
