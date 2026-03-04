package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.Test;
import org.testng.asserts.SoftAssert;

import static io.restassured.RestAssured.given;
import static org.assertj.core.api.Assertions.assertThat;

/**
 * OWASP Top 10 Security Validation Tests for ParaBank API
 *
 * <p>Validates the API against common security vulnerabilities including:
 * <ul>
 *   <li><b>A01:2021</b> — Broken Access Control (IDOR, forced browsing)</li>
 *   <li><b>A02:2021</b> — Cryptographic Failures (sensitive data exposure)</li>
 *   <li><b>A03:2021</b> — Injection (SQL injection, XSS payloads)</li>
 *   <li><b>A05:2021</b> — Security Misconfiguration (headers, methods)</li>
 *   <li><b>A07:2021</b> — Authentication Failures (brute force, weak credentials)</li>
 * </ul>
 *
 * <p>Extends {@link BaseApiTest} to inherit shared API client setup,
 * base URL configuration, and Allure reporting integration.
 *
 * @see <a href="https://owasp.org/Top10/">OWASP Top 10</a>
 */
@Epic("Security Testing")
@Feature("OWASP Top 10 Validation")
public class SecurityApiTest extends BaseApiTest {

    // ═══════════════════════════════════════════════════════════
    // A03:2021 — INJECTION TESTS
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "injection"})
    @Severity(SeverityLevel.BLOCKER)
    @Story("SQL Injection Prevention")
    @Description("Verify that SQL injection payloads in login credentials are rejected")
    public void shouldRejectSqlInjectionInLogin() {
        String[] sqlPayloads = {
            "' OR '1'='1",
            "'; DROP TABLE users; --",
            "' UNION SELECT * FROM users --",
            "admin'--",
            "1' OR '1'='1' /*",
            "' OR 1=1 --",
            "'; EXEC xp_cmdshell('dir'); --"
        };

        SoftAssert softAssert = new SoftAssert();

        for (String payload : sqlPayloads) {
            Response response = apiClient.login(payload, payload);
            softAssert.assertNotEquals(
                response.getStatusCode(), 200,
                "SQL injection payload should be rejected: " + payload
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "injection"})
    @Severity(SeverityLevel.BLOCKER)
    @Story("SQL Injection Prevention")
    @Description("Verify that SQL injection in account lookup is rejected")
    public void shouldRejectSqlInjectionInAccountLookup() {
        String[] sqlPayloads = {
            "1 OR 1=1",
            "1; DROP TABLE accounts --",
            "1 UNION SELECT * FROM accounts",
        };

        SoftAssert softAssert = new SoftAssert();

        for (String payload : sqlPayloads) {
            Response response = given()
                .spec(apiClient.getJsonSpec())
                .pathParam("accountId", payload)
                .when()
                .get("/accounts/{accountId}");

            softAssert.assertTrue(
                response.getStatusCode() == 400 ||
                response.getStatusCode() == 404 ||
                response.getStatusCode() == 500,
                "SQL injection in account lookup should fail for payload: " + payload
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "injection"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("XSS Prevention")
    @Description("Verify that XSS payloads are sanitized in API responses")
    public void shouldSanitizeXssPayloads() {
        String[] xssPayloads = {
            "<script>alert('xss')</script>",
            "<img src=x onerror=alert('xss')>",
            "javascript:alert('xss')",
            "<svg/onload=alert('xss')>",
            "'\"><script>alert('xss')</script>",
            "<iframe src=\"javascript:alert('xss')\">",
        };

        SoftAssert softAssert = new SoftAssert();

        for (String payload : xssPayloads) {
            Response response = apiClient.login(payload, "password");
            String body = response.getBody().asString();

            softAssert.assertFalse(
                body.contains("<script>"),
                "Response should not contain unescaped <script> tags for payload: " + payload
            );
            softAssert.assertFalse(
                body.contains("onerror="),
                "Response should not contain unescaped event handlers for payload: " + payload
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "injection"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Command Injection Prevention")
    @Description("Verify that OS command injection payloads are rejected")
    public void shouldRejectCommandInjection() {
        String[] cmdPayloads = {
            "; ls -la",
            "| cat /etc/passwd",
            "& whoami",
            "`id`",
            "$(cat /etc/shadow)",
        };

        SoftAssert softAssert = new SoftAssert();

        for (String payload : cmdPayloads) {
            Response response = apiClient.login(payload, payload);
            String body = response.getBody().asString();

            softAssert.assertFalse(
                body.contains("root:"),
                "Response should not contain OS file content for payload: " + payload
            );
            softAssert.assertFalse(
                body.contains("uid="),
                "Response should not contain OS command output for payload: " + payload
            );
        }

        softAssert.assertAll();
    }

    // ═══════════════════════════════════════════════════════════
    // A01:2021 — BROKEN ACCESS CONTROL
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "access-control"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("IDOR Prevention")
    @Description("Verify that accessing another user's account returns 403 or 404")
    public void shouldPreventIdorOnAccountAccess() {
        // Attempt to access account IDs that shouldn't belong to the test user
        int[] suspiciousAccountIds = {1, 2, 3, 99999, -1, 0};

        SoftAssert softAssert = new SoftAssert();

        for (int accountId : suspiciousAccountIds) {
            Response response = apiClient.getAccountById(accountId);
            softAssert.assertTrue(
                response.getStatusCode() == 403 ||
                response.getStatusCode() == 404 ||
                response.getStatusCode() == 400,
                "Account " + accountId + " should not be accessible. Got: " + response.getStatusCode()
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "access-control"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("IDOR Prevention")
    @Description("Verify that accessing another customer's data returns 403 or 404")
    public void shouldPreventIdorOnCustomerAccess() {
        int[] suspiciousCustomerIds = {1, 2, 3, 99999, -1, 0};

        SoftAssert softAssert = new SoftAssert();

        for (int customerId : suspiciousCustomerIds) {
            Response response = apiClient.getCustomerById(customerId);
            softAssert.assertTrue(
                response.getStatusCode() == 403 ||
                response.getStatusCode() == 404 ||
                response.getStatusCode() == 400,
                "Customer " + customerId + " should not be accessible. Got: " + response.getStatusCode()
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "access-control"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Forced Browsing Prevention")
    @Description("Verify that admin/internal endpoints are not publicly accessible")
    public void shouldBlockAccessToAdminEndpoints() {
        String[] adminPaths = {
            "/admin",
            "/admin/config",
            "/admin/users",
            "/internal/health",
            "/actuator",
            "/actuator/env",
            "/swagger-ui.html",
            "/api-docs",
            "/console",
            "/h2-console",
        };

        SoftAssert softAssert = new SoftAssert();

        for (String path : adminPaths) {
            Response response = given()
                .spec(apiClient.getJsonSpec())
                .when()
                .get(path);

            softAssert.assertTrue(
                response.getStatusCode() == 401 ||
                response.getStatusCode() == 403 ||
                response.getStatusCode() == 404,
                "Admin endpoint " + path + " should not be publicly accessible. Got: " + response.getStatusCode()
            );
        }

        softAssert.assertAll();
    }

    // ═══════════════════════════════════════════════════════════
    // A07:2021 — AUTHENTICATION FAILURES
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "authentication"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Brute Force Protection")
    @Description("Verify that multiple failed login attempts trigger rate limiting or lockout")
    public void shouldRateLimitFailedLoginAttempts() {
        boolean rateLimited = false;

        for (int i = 0; i < 20; i++) {
            Response response = apiClient.login("bruteforce_user", "wrong_password_" + i);
            if (response.getStatusCode() == 429 || response.getStatusCode() == 423) {
                rateLimited = true;
                break;
            }
        }

        // Note: ParaBank may not implement rate limiting.
        // This test documents the security gap if it doesn't.
        assertThat(rateLimited)
            .as("API should implement rate limiting or account lockout after repeated failed logins")
            .isTrue();
    }

    @Test(groups = {"security", "authentication"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Credential Validation")
    @Description("Verify that empty credentials are rejected")
    public void shouldRejectEmptyCredentials() {
        Response emptyBoth = apiClient.login("", "");
        assertThat(emptyBoth.getStatusCode())
            .as("Empty username and password should be rejected")
            .isNotEqualTo(200);

        Response emptyUsername = apiClient.login("", "password");
        assertThat(emptyUsername.getStatusCode())
            .as("Empty username should be rejected")
            .isNotEqualTo(200);

        Response emptyPassword = apiClient.login("john", "");
        assertThat(emptyPassword.getStatusCode())
            .as("Empty password should be rejected")
            .isNotEqualTo(200);
    }

    @Test(groups = {"security", "authentication"})
    @Severity(SeverityLevel.NORMAL)
    @Story("Credential Validation")
    @Description("Verify that excessively long credentials are handled safely")
    public void shouldHandleExcessivelyLongCredentials() {
        String longString = "A".repeat(10000);

        Response response = apiClient.login(longString, longString);
        assertThat(response.getStatusCode())
            .as("Excessively long credentials should be rejected gracefully")
            .isIn(400, 401, 403, 413, 414, 500);
    }

    // ═══════════════════════════════════════════════════════════
    // A05:2021 — SECURITY MISCONFIGURATION
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "headers"})
    @Severity(SeverityLevel.NORMAL)
    @Story("Security Headers")
    @Description("Verify that security-related HTTP headers are present in API responses")
    public void shouldIncludeSecurityHeaders() {
        Response response = given()
            .spec(apiClient.getJsonSpec())
            .when()
            .get("/");

        SoftAssert softAssert = new SoftAssert();

        // X-Content-Type-Options prevents MIME sniffing
        softAssert.assertNotNull(
            response.getHeader("X-Content-Type-Options"),
            "X-Content-Type-Options header should be present"
        );

        // X-Frame-Options prevents clickjacking
        String xFrameOptions = response.getHeader("X-Frame-Options");
        String csp = response.getHeader("Content-Security-Policy");
        softAssert.assertTrue(
            xFrameOptions != null || csp != null,
            "Either X-Frame-Options or Content-Security-Policy should be present for clickjacking protection"
        );

        // Server header should not leak version info
        String server = response.getHeader("Server");
        if (server != null) {
            softAssert.assertFalse(
                server.matches(".*\\d+\\.\\d+.*"),
                "Server header should not expose version numbers: " + server
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "headers"})
    @Severity(SeverityLevel.NORMAL)
    @Story("HTTP Methods")
    @Description("Verify that dangerous HTTP methods are disabled")
    public void shouldDisableDangerousHttpMethods() {
        String[] dangerousMethods = {"TRACE", "TRACK", "DELETE", "PATCH"};

        SoftAssert softAssert = new SoftAssert();

        for (String method : dangerousMethods) {
            Response response = given()
                .spec(apiClient.getJsonSpec())
                .when()
                .request(method, "/");

            softAssert.assertTrue(
                response.getStatusCode() == 405 ||
                response.getStatusCode() == 403 ||
                response.getStatusCode() == 404 ||
                response.getStatusCode() == 501,
                "HTTP method " + method + " on root should be disabled. Got: " + response.getStatusCode()
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "headers"})
    @Severity(SeverityLevel.NORMAL)
    @Story("CORS Configuration")
    @Description("Verify that CORS is not configured with wildcard origins")
    public void shouldNotAllowWildcardCors() {
        Response response = given()
            .spec(apiClient.getJsonSpec())
            .header("Origin", "https://malicious-site.com")
            .when()
            .get("/");

        String allowOrigin = response.getHeader("Access-Control-Allow-Origin");
        assertThat(allowOrigin)
            .as("CORS should not allow wildcard (*) origins")
            .isNotEqualTo("*");
    }

    // ═══════════════════════════════════════════════════════════
    // A02:2021 — SENSITIVE DATA EXPOSURE
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "data-exposure"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Sensitive Data Protection")
    @Description("Verify that error responses do not leak stack traces or internal details")
    public void shouldNotLeakStackTracesInErrors() {
        Response response = given()
            .spec(apiClient.getJsonSpec())
            .when()
            .get("/accounts/invalid-id");

        String body = response.getBody().asString().toLowerCase();

        SoftAssert softAssert = new SoftAssert();
        softAssert.assertFalse(body.contains("stacktrace"), "Response should not contain stack traces");
        softAssert.assertFalse(body.contains("exception"), "Response should not expose exception types");
        softAssert.assertFalse(body.contains("at com."), "Response should not contain Java stack frames");
        softAssert.assertFalse(body.contains("caused by"), "Response should not contain exception chains");
        softAssert.assertFalse(body.contains("jdbc"), "Response should not expose JDBC details");
        softAssert.assertFalse(body.contains("hibernate"), "Response should not expose ORM details");
        softAssert.assertAll();
    }

    @Test(groups = {"security", "data-exposure"})
    @Severity(SeverityLevel.CRITICAL)
    @Story("Sensitive Data Protection")
    @Description("Verify that API responses do not expose sensitive fields like passwords or SSNs")
    public void shouldNotExposeSensitiveFieldsInResponses() {
        Response response = apiClient.getCustomerById(12212);
        String body = response.getBody().asString().toLowerCase();

        SoftAssert softAssert = new SoftAssert();
        softAssert.assertFalse(body.contains("\"password\""), "Response should not contain password field");
        softAssert.assertFalse(body.contains("\"ssn\""), "Response should not contain SSN field");
        softAssert.assertFalse(body.contains("\"creditcard\""), "Response should not contain credit card field");
        softAssert.assertFalse(body.contains("\"secret\""), "Response should not contain secret field");
        softAssert.assertAll();
    }

    // ═══════════════════════════════════════════════════════════
    // ADDITIONAL SECURITY VALIDATIONS
    // ═══════════════════════════════════════════════════════════

    @Test(groups = {"security", "input-validation"})
    @Severity(SeverityLevel.NORMAL)
    @Story("Input Validation")
    @Description("Verify that special characters in input are handled safely")
    public void shouldHandleSpecialCharactersInInput() {
        String[] specialInputs = {
            "null", "undefined", "NaN",
            "../../../etc/passwd",
            "\\x00\\x01\\x02",
            "{\"$gt\": \"\"}",  // NoSQL injection
            "{{7*7}}",          // SSTI
        };

        SoftAssert softAssert = new SoftAssert();

        for (String input : specialInputs) {
            Response response = apiClient.login(input, input);
            softAssert.assertTrue(
                response.getStatusCode() != 200 && response.getStatusCode() < 500,
                "Special input should be rejected gracefully (not cause server error): " + input +
                " — Got: " + response.getStatusCode()
            );
        }

        softAssert.assertAll();
    }

    @Test(groups = {"security", "input-validation"})
    @Severity(SeverityLevel.NORMAL)
    @Story("Input Validation")
    @Description("Verify that negative and boundary values are handled safely in financial operations")
    public void shouldRejectInvalidFinancialAmounts() {
        // Attempt transfer with negative amount
        Response negativeTransfer = apiClient.transfer(13344, 13455, -100.00);
        assertThat(negativeTransfer.getStatusCode())
            .as("Negative transfer amount should be rejected")
            .isIn(400, 403, 500);

        // Attempt transfer with zero amount
        Response zeroTransfer = apiClient.transfer(13344, 13455, 0);
        assertThat(zeroTransfer.getStatusCode())
            .as("Zero transfer amount should be rejected")
            .isIn(400, 403, 500);

        // Attempt transfer with extremely large amount
        Response largeTransfer = apiClient.transfer(13344, 13455, 999999999999.99);
        assertThat(largeTransfer.getStatusCode())
            .as("Extremely large transfer amount should be rejected or handled gracefully")
            .isIn(200, 400, 403, 500);
    }
}
