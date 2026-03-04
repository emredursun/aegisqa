import { test, expect } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';
import { TestDataFactory } from '@shared/fixtures/test-data-factory';

/**
 * Registration Tests
 * 
 * Test suite for ParaBank user registration functionality.
 * Covers successful registration, validation, and edge cases.
 * 
 * @group ui
 * @group registration
 */
test.describe('User Registration', () => {
  test.beforeEach(async () => {
    await allure.epic('ParaBank UI');
    await allure.feature('Registration');
  });

  test('should register a new user successfully', async ({ registerPage }) => {
    await allure.story('Successful Registration');
    await allure.severity('blocker');

    const userData = TestDataFactory.createUser();

    await registerPage.navigateTo('/parabank/register.htm');
    await registerPage.register({
      firstName: userData.firstName,
      lastName: userData.lastName,
      address: '123 Test Street',
      city: 'Test City',
      state: 'CA',
      zipCode: '90210',
      phone: '555-0199',
      ssn: '123-45-6789',
      username: userData.username,
      password: userData.password,
    });

    const isSuccessful = await registerPage.isRegistrationSuccessful();
    expect(isSuccessful).toBe(true);

    const welcomeMessage = await registerPage.getWelcomeMessage();
    expect(welcomeMessage).toContain(userData.username);
  });

  test('should show validation errors for empty form', async ({ registerPage }) => {
    await allure.story('Form Validation');
    await allure.severity('critical');

    await registerPage.navigateTo('/parabank/register.htm');
    await registerPage.submitEmpty();

    const hasErrors = await registerPage.hasErrors();
    expect(hasErrors).toBe(true);

    const errors = await registerPage.getErrorMessages();
    expect(errors.length).toBeGreaterThan(0);
  });

  test('should reject registration with mismatched passwords', async ({ registerPage }) => {
    await allure.story('Password Validation');
    await allure.severity('critical');

    const userData = TestDataFactory.createUser();

    await registerPage.navigateTo('/parabank/register.htm');
    await registerPage.registerWithMismatchedPasswords(
      {
        firstName: userData.firstName,
        lastName: userData.lastName,
        address: '456 Mismatch Blvd',
        city: 'Error City',
        state: 'NY',
        zipCode: '10001',
        phone: '555-0200',
        ssn: '987-65-4321',
        username: userData.username,
        password: userData.password,
      },
      'completely_different_password'
    );

    const hasErrors = await registerPage.hasErrors();
    expect(hasErrors).toBe(true);
  });

  test('should reject duplicate username registration', async ({ registerPage }) => {
    await allure.story('Duplicate Username');
    await allure.severity('critical');

    // Try to register with the default test user credentials
    await registerPage.navigateTo('/parabank/register.htm');
    await registerPage.register({
      firstName: 'John',
      lastName: 'Smith',
      address: '789 Duplicate St',
      city: 'Dup City',
      state: 'TX',
      zipCode: '73301',
      phone: '555-0300',
      ssn: '111-22-3333',
      username: 'john', // existing user
      password: 'demo',
    });

    // Should show error about existing username
    const hasErrors = await registerPage.hasErrors();
    const resultTitle = await registerPage.getResultTitle();
    
    // Either errors shown or title indicates failure
    expect(hasErrors || !resultTitle.includes('Welcome')).toBe(true);
  });

  test('should navigate to registration from login page', async ({ loginPage, registerPage }) => {
    await allure.story('Navigation');
    await allure.severity('normal');

    await loginPage.navigateTo('/parabank/index.htm');
    await registerPage.goToRegister();

    const url = registerPage.getCurrentUrl();
    expect(url).toContain('register');
  });
});
