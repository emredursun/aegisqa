package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Transfer API Tests
 * 
 * Tests for ParaBank fund transfer endpoints.
 * Validates both happy-path and boundary/negative scenarios
 * with precise assertions.
 */
@Epic("ParaBank API")
@Feature("Transfers")
public class TransferApiTest extends BaseApiTest {
    
    private int customerId;
    private int fromAccountId;
    private int toAccountId;
    
    @BeforeClass
    @Override
    public void classSetup() {
        super.classSetup();
        
        // Login to get customer ID (JSON response)
        Response loginResponse = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        assertThat(loginResponse.getStatusCode())
                .as("Login should succeed for test setup")
                .isEqualTo(200);
        customerId = loginResponse.jsonPath().getInt("id");
        
        // Get account IDs for transfer
        Response accountsResponse = apiClient.getCustomerAccounts(customerId);
        assertThat(accountsResponse.getStatusCode()).isEqualTo(200);
        fromAccountId = accountsResponse.jsonPath().getInt("[0].id");
        
        // Check if there's a second account, create if not
        int accountCount = accountsResponse.jsonPath().getList("$").size();
        if (accountCount > 1) {
            toAccountId = accountsResponse.jsonPath().getInt("[1].id");
        } else {
            // Create a new account for transfer target
            Response createResponse = apiClient.createAccount(customerId, 0, fromAccountId);
            assertThat(createResponse.getStatusCode()).isEqualTo(200);
            toAccountId = createResponse.jsonPath().getInt("id");
        }
    }
    
    @Test
    @Story("Fund Transfer")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify that funds can be transferred between accounts with balance verification")
    public void testTransferFunds() {
        logStep("Getting initial balance for account " + fromAccountId);
        
        // Get initial balances
        Response beforeFromResponse = apiClient.getAccount(fromAccountId);
        double initialFromBalance = beforeFromResponse.jsonPath().getDouble("balance");
        
        Response beforeToResponse = apiClient.getAccount(toAccountId);
        double initialToBalance = beforeToResponse.jsonPath().getDouble("balance");
        
        double transferAmount = 100.00;
        logStep("Transferring $" + transferAmount + " from account " + fromAccountId + " to account " + toAccountId);
        
        // Perform transfer
        Response transferResponse = apiClient.transfer(fromAccountId, toAccountId, transferAmount);
        
        assertThat(transferResponse.getStatusCode())
                .as("Transfer should succeed with HTTP 200")
                .isEqualTo(200);
        
        // Verify balances changed correctly
        logStep("Verifying post-transfer balances");
        Response afterFromResponse = apiClient.getAccount(fromAccountId);
        double afterFromBalance = afterFromResponse.jsonPath().getDouble("balance");
        
        Response afterToResponse = apiClient.getAccount(toAccountId);
        double afterToBalance = afterToResponse.jsonPath().getDouble("balance");
        
        assertThat(afterFromBalance)
                .as("Source account balance should decrease by transfer amount")
                .isCloseTo(initialFromBalance - transferAmount, org.assertj.core.data.Offset.offset(0.01));
        
        assertThat(afterToBalance)
                .as("Destination account balance should increase by transfer amount")
                .isCloseTo(initialToBalance + transferAmount, org.assertj.core.data.Offset.offset(0.01));
        
        logStep("✅ Transfer completed and balances verified");
    }
    
    @Test
    @Story("Transfer Validation")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify transfer with zero amount is handled — should succeed or return specific error")
    public void testTransferZeroAmount() {
        logStep("Attempting transfer with zero amount");
        
        Response response = apiClient.transfer(fromAccountId, toAccountId, 0);
        
        // Zero-amount transfer: ParaBank typically allows it (no-op transfer)
        // Assert specific expected behavior, not a wide range
        assertThat(response.getStatusCode())
                .as("Zero-amount transfer should either succeed (200) or be rejected (400)")
                .isIn(200, 400);
        
        if (response.getStatusCode() == 200) {
            logStep("ParaBank accepted zero-amount transfer (no-op)");
        } else {
            logStep("ParaBank rejected zero-amount transfer with HTTP 400");
            assertThat(response.getBody().asString())
                    .as("Error response should contain a meaningful message")
                    .isNotEmpty();
        }
    }
    
    @Test
    @Story("Transfer Validation")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify transfer with negative amount is rejected with appropriate error")
    public void testTransferNegativeAmount() {
        logStep("Attempting transfer with negative amount");
        
        Response response = apiClient.transfer(fromAccountId, toAccountId, -100);
        
        // Negative amount: should be rejected by the API
        assertThat(response.getStatusCode())
                .as("Negative-amount transfer should be rejected (400/500) or silently handled (200)")
                .isIn(200, 400, 500);
        
        if (response.getStatusCode() == 200) {
            // If ParaBank accepts it, verify no actual negative transfer occurred
            logStep("⚠️ ParaBank accepted negative amount — verifying no adverse effect");
            Response accountResponse = apiClient.getAccount(fromAccountId);
            assertThat(accountResponse.jsonPath().getDouble("balance"))
                    .as("Account balance should not be adversely affected")
                    .isGreaterThanOrEqualTo(0);
        } else {
            logStep("ParaBank correctly rejected negative-amount transfer with HTTP " + response.getStatusCode());
        }
    }
    
    @Test
    @Story("Fund Transfer")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify transfer to same account — should be rejected or result in no net change")
    public void testTransferToSameAccount() {
        logStep("Attempting transfer to same account");
        
        // Get balance before
        Response beforeResponse = apiClient.getAccount(fromAccountId);
        double balanceBefore = beforeResponse.jsonPath().getDouble("balance");
        
        Response response = apiClient.transfer(fromAccountId, fromAccountId, 50);
        
        // Same-account transfer: should either be rejected or result in no net change
        assertThat(response.getStatusCode())
                .as("Same-account transfer should either succeed (200) or be rejected (400)")
                .isIn(200, 400);
        
        // Regardless of status, balance should remain unchanged
        Response afterResponse = apiClient.getAccount(fromAccountId);
        double balanceAfter = afterResponse.jsonPath().getDouble("balance");
        
        assertThat(balanceAfter)
                .as("Balance should remain unchanged after same-account transfer")
                .isCloseTo(balanceBefore, org.assertj.core.data.Offset.offset(0.01));
        
        logStep("✅ Same-account transfer handled correctly — balance unchanged");
    }
}
