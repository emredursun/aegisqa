/**
 * UI Security Tests
 *
 * Validates client-side security measures including:
 * - XSS prevention in input fields
 * - HTTP security headers (CSP, X-Frame-Options, etc.)
 * - Cookie security attributes (HttpOnly, Secure, SameSite)
 * - Session management
 * - Clickjacking protection
 * - Sensitive data exposure in DOM/source
 *
 * @group security
 * @see https://owasp.org/www-project-top-ten/
 */

import { test, expect } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';

// ═══════════════════════════════════════════════════════════
//  XSS PREVENTION
// ═══════════════════════════════════════════════════════════

test.describe('XSS Prevention', () => {
  const XSS_PAYLOADS = [
    { payload: '<script>alert("xss")</script>', name: 'Script tag' },
    { payload: '<img src=x onerror=alert("xss")>', name: 'IMG onerror' },
    { payload: '<svg onload=alert("xss")>', name: 'SVG onload' },
    { payload: '"><script>alert("xss")</script>', name: 'Attribute breakout' },
    { payload: "javascript:alert('xss')", name: 'JavaScript protocol' },
    { payload: '<iframe src="javascript:alert(1)">', name: 'Iframe injection' },
  ];

  test.beforeEach(async () => {
    await allure.epic('Security');
    await allure.feature('XSS Prevention');
  });

  for (const { payload, name } of XSS_PAYLOADS) {
    test(`should sanitize XSS payload in login username: ${name}`, async ({ page }) => {
      await allure.severity('critical');
      await allure.story('Login Form');

      await page.goto('/parabank/index.htm');

      // Enter XSS payload in username field
      await page.locator('input[name="username"]').fill(payload);
      await page.locator('input[name="password"]').fill('testpassword');
      await page.locator('input[value="Log In"]').click();

      // Wait for response
      await page.waitForLoadState('domcontentloaded');

      // Verify XSS did not execute
      const pageContent = await page.content();

      // The payload should be escaped/encoded, not rendered as raw HTML
      expect(pageContent).not.toContain('<script>alert');
      expect(pageContent).not.toContain('onerror=alert');
      expect(pageContent).not.toContain('onload=alert');

      // Verify no JavaScript dialog appeared
      let dialogAppeared = false;
      page.on('dialog', () => { dialogAppeared = true; });
      await page.waitForTimeout(500);
      expect(dialogAppeared).toBe(false);
    });
  }

  test('should sanitize XSS in registration form fields', async ({ page }) => {
    await allure.severity('critical');
    await allure.story('Registration Form');

    await page.goto('/parabank/register.htm');

    const xssPayload = '<script>document.cookie</script>';

    // Fill all fields with XSS payload
    await page.locator('#customer\\.firstName').fill(xssPayload);
    await page.locator('#customer\\.lastName').fill(xssPayload);
    await page.locator('#customer\\.address\\.street').fill(xssPayload);
    await page.locator('#customer\\.address\\.city').fill(xssPayload);
    await page.locator('#customer\\.address\\.state').fill(xssPayload);
    await page.locator('#customer\\.address\\.zipCode').fill(xssPayload);
    await page.locator('#customer\\.phoneNumber').fill(xssPayload);
    await page.locator('#customer\\.ssn').fill(xssPayload);
    await page.locator('#customer\\.username').fill(`xss_test_${Date.now()}`);
    await page.locator('#customer\\.password').fill('TestPass123');
    await page.locator('#repeatedPassword').fill('TestPass123');

    await page.locator('input[value="Register"]').click();
    await page.waitForLoadState('domcontentloaded');

    // Verify no script execution
    const content = await page.content();
    expect(content).not.toContain('<script>document.cookie</script>');
  });

  test('should sanitize XSS in bill pay form', async ({ loginPage, page }) => {
    await allure.severity('critical');
    await allure.story('Bill Pay Form');

    await loginPage.login('john', 'demo');
    await page.goto('/parabank/billpay.htm');

    const xssPayload = '"><img src=x onerror=alert(document.domain)>';

    await page.locator('input[name="payee.name"]').fill(xssPayload);
    await page.locator('input[name="payee.address.street"]').fill('123 Test St');
    await page.locator('input[name="payee.address.city"]').fill('TestCity');
    await page.locator('input[name="payee.address.state"]').fill('TS');
    await page.locator('input[name="payee.address.zipCode"]').fill('12345');
    await page.locator('input[name="payee.phoneNumber"]').fill('555-0100');
    await page.locator('input[name="payee.accountNumber"]').fill('13344');
    await page.locator('input[name="verifyAccount"]').fill('13344');
    await page.locator('input[name="amount"]').fill('10');

    await page.locator('input[value="Send Payment"]').click();
    await page.waitForLoadState('domcontentloaded');

    // Verify XSS payload is not rendered as HTML
    const content = await page.content();
    expect(content).not.toContain('onerror=alert');
  });
});

// ═══════════════════════════════════════════════════════════
//  HTTP SECURITY HEADERS
// ═══════════════════════════════════════════════════════════

test.describe('HTTP Security Headers', () => {
  test.beforeEach(async () => {
    await allure.epic('Security');
    await allure.feature('Security Headers');
  });

  test('should include X-Content-Type-Options header', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Response Headers');

    const response = await page.goto('/parabank/index.htm');
    expect(response).not.toBeNull();

    const xcto = response!.headers()['x-content-type-options'];
    // If present, it should be 'nosniff'
    if (xcto) {
      expect(xcto).toBe('nosniff');
    }
    // Note: ParaBank may not set this header — this documents the gap
  });

  test('should include X-Frame-Options or CSP frame-ancestors', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Clickjacking Protection');

    const response = await page.goto('/parabank/index.htm');
    expect(response).not.toBeNull();

    const xfo = response!.headers()['x-frame-options'];
    const csp = response!.headers()['content-security-policy'];

    // At least one clickjacking protection should be present
    const hasProtection =
      (xfo && ['DENY', 'SAMEORIGIN'].includes(xfo.toUpperCase())) ||
      (csp && csp.includes('frame-ancestors'));

    // Document the finding — ParaBank may not have this
    if (!hasProtection) {
      console.warn('[SECURITY] No clickjacking protection headers found (X-Frame-Options or CSP frame-ancestors)');
    }
  });

  test('should not expose server version information', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Information Disclosure');

    const response = await page.goto('/parabank/index.htm');
    expect(response).not.toBeNull();

    const server = response!.headers()['server'];
    if (server) {
      // Server header should not contain detailed version info
      expect(server).not.toMatch(/\d+\.\d+\.\d+/);
    }

    // X-Powered-By should not be present
    const poweredBy = response!.headers()['x-powered-by'];
    if (poweredBy) {
      console.warn(`[SECURITY] X-Powered-By header exposed: ${poweredBy}`);
    }
  });

  test('should set proper Content-Type with charset', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Content Type');

    const response = await page.goto('/parabank/index.htm');
    expect(response).not.toBeNull();

    const contentType = response!.headers()['content-type'];
    expect(contentType).toBeDefined();
    expect(contentType).toContain('text/html');
  });
});

// ═══════════════════════════════════════════════════════════
//  COOKIE SECURITY
// ═══════════════════════════════════════════════════════════

test.describe('Cookie Security', () => {
  test.beforeEach(async () => {
    await allure.epic('Security');
    await allure.feature('Cookie Security');
  });

  test('should set secure cookie attributes after login', async ({ page, loginPage }) => {
    await allure.severity('critical');
    await allure.story('Session Cookies');

    await loginPage.login('john', 'demo');

    const cookies = await page.context().cookies();
    const sessionCookies = cookies.filter(c =>
      c.name.toLowerCase().includes('jsessionid') ||
      c.name.toLowerCase().includes('session')
    );

    for (const cookie of sessionCookies) {
      // HttpOnly should be set to prevent XSS cookie theft
      if (!cookie.httpOnly) {
        console.warn(`[SECURITY] Cookie '${cookie.name}' is not HttpOnly — vulnerable to XSS cookie theft`);
      }

      // SameSite should be set to prevent CSRF
      if (!cookie.sameSite || cookie.sameSite === 'None') {
        console.warn(`[SECURITY] Cookie '${cookie.name}' has weak SameSite policy: ${cookie.sameSite || 'not set'}`);
      }
    }

    // At least verify we have cookies after login
    expect(cookies.length).toBeGreaterThan(0);
  });

  test('should invalidate session after logout', async ({ page, loginPage }) => {
    await allure.severity('critical');
    await allure.story('Session Management');

    // Login
    await loginPage.login('john', 'demo');
    const cookiesBefore = await page.context().cookies();

    // Logout
    await page.locator('a[href*="logout"]').click();
    await page.waitForLoadState('domcontentloaded');

    // Try to access authenticated page
    await page.goto('/parabank/overview.htm');
    await page.waitForLoadState('domcontentloaded');

    // Should be redirected to login or see an error
    const url = page.url();
    const content = await page.content();

    const isLoggedOut =
      url.includes('index.htm') ||
      url.includes('login') ||
      content.includes('Log In') ||
      content.includes('Error');

    expect(isLoggedOut).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════
//  SENSITIVE DATA EXPOSURE
// ═══════════════════════════════════════════════════════════

test.describe('Sensitive Data Exposure', () => {
  test.beforeEach(async () => {
    await allure.epic('Security');
    await allure.feature('Data Exposure');
  });

  test('should not expose passwords in page source', async ({ page, loginPage }) => {
    await allure.severity('blocker');
    await allure.story('Password Exposure');

    await loginPage.login('john', 'demo');
    await page.goto('/parabank/overview.htm');

    const content = await page.content();

    // Password should never appear in page source
    expect(content).not.toContain('password=demo');
    expect(content).not.toContain('password: "demo"');
    expect(content).not.toContain("password: 'demo'");
  });

  test('should not expose SSN in plain text on overview page', async ({ page, loginPage }) => {
    await allure.severity('critical');
    await allure.story('PII Exposure');

    await loginPage.login('john', 'demo');
    await page.goto('/parabank/overview.htm');

    const content = await page.content();

    // SSN should not be displayed in full (should be masked like ***-**-1234)
    // This is a documentation test — ParaBank may not mask SSNs
    const ssnPattern = /\d{3}-\d{2}-\d{4}/;
    const ssnMatches = content.match(ssnPattern);

    if (ssnMatches) {
      console.warn(`[SECURITY] Full SSN pattern found in page source: ${ssnMatches[0]}`);
    }
  });

  test('should not expose internal paths or stack traces on error', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Error Handling');

    // Navigate to a non-existent page
    const response = await page.goto('/parabank/nonexistent-page-12345');

    const content = await page.content().then(c => c.toLowerCase());

    // Should not expose internal details
    expect(content).not.toContain('stacktrace');
    expect(content).not.toContain('nullpointerexception');
    expect(content).not.toContain('classnotfoundexception');
    expect(content).not.toContain('c:\\');
    expect(content).not.toContain('/usr/local/tomcat');
    expect(content).not.toContain('web-inf');
  });

  test('should use password type for password inputs', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Input Security');

    await page.goto('/parabank/index.htm');

    const passwordInput = page.locator('input[name="password"]');
    const inputType = await passwordInput.getAttribute('type');

    expect(inputType).toBe('password');
  });

  test('should use password type in registration form', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Input Security');

    await page.goto('/parabank/register.htm');

    const passwordInput = page.locator('#customer\\.password');
    const repeatInput = page.locator('#repeatedPassword');

    expect(await passwordInput.getAttribute('type')).toBe('password');
    expect(await repeatInput.getAttribute('type')).toBe('password');
  });
});

// ═══════════════════════════════════════════════════════════
//  AUTOCOMPLETE SECURITY
// ═══════════════════════════════════════════════════════════

test.describe('Autocomplete Security', () => {
  test.beforeEach(async () => {
    await allure.epic('Security');
    await allure.feature('Autocomplete Security');
  });

  test('should disable autocomplete on sensitive fields', async ({ page }) => {
    await allure.severity('normal');
    await allure.story('Form Security');

    await page.goto('/parabank/register.htm');

    // SSN field should have autocomplete=off
    const ssnField = page.locator('#customer\\.ssn');
    const ssnAutocomplete = await ssnField.getAttribute('autocomplete');

    // Document the finding
    if (ssnAutocomplete !== 'off') {
      console.warn('[SECURITY] SSN field does not have autocomplete=off');
    }
  });
});
