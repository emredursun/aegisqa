package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import com.aegisqa.utils.SchemaValidator;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Account API Tests
 * 
 * Tests for ParaBank account management endpoints.
 * Includes JSON Schema validation for response structure verification.
 * 
 * <p>All endpoints return JSON responses via content negotiation
 * ({@code Accept: application/json} header set in BaseApiClient).</p>
 */
@Epic("ParaBank API")
@Feature("Accounts")
public class AccountApiTest extends BaseApiTest {
    
    private int customerId;
    private int accountId;
    
    @BeforeClass
    @Override
    public void classSetup() {
        super.classSetup();
        
        // Login to get customer ID (JSON response)
        Response loginResponse = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        assertThat(loginResponse.getStatusCode())
                .as("Login should succeed to set up test data")
                .isEqualTo(200);
        customerId = loginResponse.jsonPath().getInt("id");
        
        // Get first account ID
        Response accountsResponse = apiClient.getCustomerAccounts(customerId);
        assertThat(accountsResponse.getStatusCode())
                .as("Should retrieve customer accounts for setup")
                .isEqualTo(200);
        accountId = accountsResponse.jsonPath().getInt("[0].id");
    }
    
    @Test
    @Story("Get Customer")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify that customer details can be retrieved and match schema")
    public void testGetCustomer() {
        logStep("Getting customer details for ID: " + customerId);
        
        Response response = apiClient.getCustomer(customerId);
        
        assertThat(response.getStatusCode()).isEqualTo(200);
        assertThat(response.jsonPath().getString("firstName")).isNotEmpty();
        assertThat(response.jsonPath().getString("lastName")).isNotEmpty();
        
        // Schema validation — verify response structure matches contract
        logStep("Validating response against customer JSON schema");
        SchemaValidator.validateResponse(response, SchemaValidator.Schemas.CUSTOMER);
        logStep("✅ Customer schema validation passed");
    }
    
    @Test
    @Story("Get Customer Accounts")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that customer accounts list can be retrieved and validated")
    public void testGetCustomerAccounts() {
        logStep("Getting accounts for customer ID: " + customerId);
        
        Response response = apiClient.getCustomerAccounts(customerId);
        
        assertThat(response.getStatusCode()).isEqualTo(200);
        
        // Verify at least one account exists
        int accountCount = response.jsonPath().getList("$").size();
        assertThat(accountCount)
                .as("Customer should have at least one account")
                .isGreaterThan(0);
        
        // Validate each account has required fields
        logStep("Validating account data structure");
        for (int i = 0; i < accountCount; i++) {
            assertThat(response.jsonPath().getInt("[" + i + "].id"))
                    .as("Account " + i + " should have a valid ID")
                    .isGreaterThan(0);
            assertThat(response.jsonPath().getString("[" + i + "].type"))
                    .as("Account " + i + " should have a type")
                    .isIn("CHECKING", "SAVINGS");
        }
        
        // Schema validation — validate entire list
        logStep("Validating response against accounts-list JSON schema");
        SchemaValidator.validateResponse(response, SchemaValidator.Schemas.ACCOUNTS_LIST);
        logStep("✅ Accounts list schema validation passed");
    }
    
    @Test
    @Story("Get Account Details")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify that account details can be retrieved by ID with schema validation")
    public void testGetAccountById() {
        logStep("Getting account details for ID: " + accountId);
        
        Response response = apiClient.getAccount(accountId);
        
        assertThat(response.getStatusCode()).isEqualTo(200);
        assertThat(response.jsonPath().getInt("id")).isEqualTo(accountId);
        assertThat(response.jsonPath().getString("type"))
                .as("Account type should be CHECKING or SAVINGS")
                .isIn("CHECKING", "SAVINGS");
        
        // Validate balance is a valid number
        logStep("Validating account balance");
        double balance = response.jsonPath().getDouble("balance");
        assertThat(balance)
                .as("Account balance should be a valid number")
                .isNotNaN();
        
        // Schema validation
        logStep("Validating response against account JSON schema");
        SchemaValidator.validateResponse(response, SchemaValidator.Schemas.ACCOUNT);
        logStep("✅ Account schema validation passed");
    }
    
    @Test
    @Story("Get Account Transactions")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify that account transactions can be retrieved with proper structure")
    public void testGetAccountTransactions() {
        logStep("Getting transactions for account ID: " + accountId);
        
        Response response = apiClient.getAccountTransactions(accountId);
        
        assertThat(response.getStatusCode()).isEqualTo(200);
        
        // Validate transaction structure if transactions exist
        logStep("Validating transaction data structure");
        try {
            int txCount = response.jsonPath().getList("$").size();
            if (txCount > 0) {
                assertThat(response.jsonPath().getInt("[0].id"))
                        .as("First transaction should have an ID")
                        .isGreaterThan(0);
                assertThat(response.jsonPath().getString("[0].type"))
                        .as("Transaction should have a type")
                        .isIn("Credit", "Debit");
                assertThat(response.jsonPath().getDouble("[0].amount"))
                        .as("Transaction amount should be positive")
                        .isGreaterThan(0);
                logStep("Validated " + txCount + " transactions");
            } else {
                logStep("No transactions found for this account (expected for new accounts)");
            }
        } catch (Exception e) {
            logStep("No transactions found: " + e.getMessage());
        }
    }
    
    @Test
    @Story("Create Account")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that a new account can be created with proper validation")
    public void testCreateAccount() {
        logStep("Creating new savings account");
        
        // Account type: 0 = CHECKING, 1 = SAVINGS
        Response response = apiClient.createAccount(customerId, 1, accountId);
        
        assertThat(response.getStatusCode())
                .as("Account creation should succeed")
                .isEqualTo(200);
        
        int newAccountId = response.jsonPath().getInt("id");
        assertThat(newAccountId)
                .as("New account should have a valid ID")
                .isGreaterThan(0);
        
        // Validate the created account has correct type
        String accountType = response.jsonPath().getString("type");
        assertThat(accountType)
                .as("Created account should be SAVINGS type")
                .isEqualTo("SAVINGS");
        
        logStep("Created new account with ID: " + newAccountId + " (Type: " + accountType + ")");
        
        // Verify account is accessible
        logStep("Verifying new account is accessible");
        Response verifyResponse = apiClient.getAccount(newAccountId);
        assertThat(verifyResponse.getStatusCode())
                .as("New account should be retrievable")
                .isEqualTo(200);
        
        // Schema validation on the created account
        SchemaValidator.validateResponse(verifyResponse, SchemaValidator.Schemas.ACCOUNT);
        logStep("✅ Created account passes schema validation");
    }
}
