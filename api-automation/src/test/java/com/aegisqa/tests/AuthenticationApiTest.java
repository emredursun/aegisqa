package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Authentication API Tests
 * 
 * Tests for ParaBank login/authentication endpoints.
 * Validates both positive and negative authentication scenarios
 * with precise, deterministic assertions.
 */
@Epic("ParaBank API")
@Feature("Authentication")
public class AuthenticationApiTest extends BaseApiTest {
    
    @Test
    @Story("Valid Login")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that login with valid credentials returns customer data with expected fields")
    public void testLoginWithValidCredentials() {
        logStep("Attempting login with valid credentials");
        
        Response response = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        
        logStep("Verifying response status code");
        assertThat(response.getStatusCode())
                .as("Login with valid credentials should return HTTP 200")
                .isEqualTo(200);
        
        logStep("Verifying customer data in response");
        int customerId = response.jsonPath().getInt("id");
        assertThat(customerId)
                .as("Customer ID should be a positive integer")
                .isGreaterThan(0);
        
        String firstName = response.jsonPath().getString("firstName");
        assertThat(firstName)
                .as("Customer firstName should not be empty")
                .isNotEmpty();
        
        String lastName = response.jsonPath().getString("lastName");
        assertThat(lastName)
                .as("Customer lastName should not be empty")
                .isNotEmpty();
        
        logStep("✅ Login successful — Customer ID: " + customerId + ", Name: " + firstName + " " + lastName);
    }
    
    @Test
    @Story("Invalid Login")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that login with invalid credentials fails with appropriate error response")
    public void testLoginWithInvalidCredentials() {
        logStep("Attempting login with invalid credentials");
        
        Response response = apiClient.login("invaliduser", "wrongpassword");
        
        logStep("Verifying response indicates authentication failure");
        
        // ParaBank returns different codes depending on version:
        // - 200 with error body, or
        // - 400/401/404 with error message
        int statusCode = response.getStatusCode();
        assertThat(statusCode)
                .as("Invalid login should return an error status (400/401/404) or 200 with error body")
                .isIn(200, 400, 401, 404);
        
        if (statusCode == 200) {
            // If 200, the body should NOT contain valid customer data
            String body = response.getBody().asString();
            assertThat(body)
                    .as("Response body for invalid login should indicate error, not contain valid customer")
                    .satisfiesAnyOf(
                        b -> assertThat(b).containsIgnoringCase("error"),
                        b -> assertThat(b).containsIgnoringCase("could not"),
                        b -> assertThat(b).isEmpty()
                    );
            logStep("ParaBank returned 200 with error body for invalid credentials");
        } else {
            logStep("ParaBank correctly returned HTTP " + statusCode + " for invalid credentials");
        }
    }
    
    @Test
    @Story("Empty Credentials")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify that login with empty credentials fails with appropriate error")
    public void testLoginWithEmptyCredentials() {
        logStep("Attempting login with empty credentials");
        
        Response response = apiClient.login("", "");
        
        logStep("Verifying response for empty credentials");
        int statusCode = response.getStatusCode();
        
        // Empty credentials should NOT return a valid customer
        assertThat(statusCode)
                .as("Empty credentials should return error (400/401/404) or 200 with error body")
                .isIn(200, 400, 401, 404);
        
        if (statusCode == 200) {
            String body = response.getBody().asString();
            // Verify the response does NOT contain a valid customer ID
            assertThat(body)
                    .as("Empty credentials should not return valid customer data")
                    .satisfiesAnyOf(
                        b -> assertThat(b).containsIgnoringCase("error"),
                        b -> assertThat(b).containsIgnoringCase("could not"),
                        b -> assertThat(b).isEmpty()
                    );
            logStep("ParaBank returned 200 with error indication for empty credentials");
        } else {
            logStep("ParaBank correctly returned HTTP " + statusCode + " for empty credentials");
        }
    }
    
    @Test
    @Story("SQL Injection Prevention")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that SQL injection attempts in login are properly handled")
    public void testLoginSqlInjection() {
        logStep("Attempting login with SQL injection payload");
        
        Response response = apiClient.login("' OR '1'='1", "' OR '1'='1");
        
        int statusCode = response.getStatusCode();
        assertThat(statusCode)
                .as("SQL injection should not return a successful login")
                .isIn(200, 400, 401, 404, 500);
        
        if (statusCode == 200) {
            // If 200, verify it's NOT a successful authentication
            String body = response.getBody().asString();
            assertThat(body)
                    .as("SQL injection should not yield valid customer data")
                    .satisfiesAnyOf(
                        b -> assertThat(b).containsIgnoringCase("error"),
                        b -> assertThat(b).containsIgnoringCase("could not"),
                        b -> assertThat(b).isEmpty(),
                        b -> assertThat(b).doesNotContain("firstName")
                    );
            logStep("SQL injection attempt did not yield valid customer data");
        } else {
            logStep("SQL injection correctly rejected with HTTP " + statusCode);
        }
    }
}
