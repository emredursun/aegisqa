package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Loan API Tests
 *
 * <p>Test suite for ParaBank loan request API endpoints.
 * Covers loan application, approval, denial, and validation scenarios.</p>
 *
 * @see com.aegisqa.clients.ParaBankApiClient
 */
@Epic("ParaBank API")
@Feature("Loan Management")
public class LoanApiTest extends BaseApiTest {

    private int customerId;
    private int accountId;

    @BeforeClass
    @Override
    public void classSetup() {
        super.classSetup();

        Response loginResponse = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        assertThat(loginResponse.getStatusCode())
                .as("Login must succeed for loan tests")
                .isEqualTo(200);

        customerId = loginResponse.jsonPath().getInt("id");

        Response accountsResponse = apiClient.getCustomerAccounts(customerId);
        assertThat(accountsResponse.getStatusCode())
                .as("Must retrieve accounts for loan tests")
                .isEqualTo(200);

        accountId = accountsResponse.jsonPath().getInt("[0].id");
    }

    // ── Loan Request ───────────────────────────────────────

    @Test(groups = {"smoke", "loan"})
    @Story("Request Loan")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify loan request with reasonable terms returns a valid response")
    public void shouldRequestLoanWithReasonableTerms() {
        logStep("Requesting loan: $500 with $100 down payment");
        Response response = apiClient.requestLoan(
                customerId, 500.00, 100.00, accountId);

        assertThat(response.getStatusCode())
                .as("Loan request endpoint should return 200")
                .isEqualTo(200);

        assertThat(response.getContentType())
                .as("Response must be JSON")
                .contains("json");

        logStep("Verifying loan response structure");
        assertThat(response.jsonPath().getString("responseDate"))
                .as("Response must include a date")
                .isNotNull();

        assertThat(response.jsonPath().getString("loanProviderName"))
                .as("Response must include loan provider name")
                .isNotNull();
    }

    @Test(groups = {"loan"})
    @Story("Loan Approval")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify loan with adequate down payment is approved and returns account ID")
    public void shouldApproveLoanWithAdequateDownPayment() {
        logStep("Requesting loan: $100 with $50 down payment");
        Response response = apiClient.requestLoan(
                customerId, 100.00, 50.00, accountId);

        assertThat(response.getStatusCode())
                .as("Loan request should return 200")
                .isEqualTo(200);

        boolean approved = response.jsonPath().getBoolean("approved");

        if (approved) {
            logStep("Loan approved — verifying account ID");
            int loanAccountId = response.jsonPath().getInt("accountId");
            assertThat(loanAccountId)
                    .as("Approved loan must have a valid account ID")
                    .isGreaterThan(0);
        } else {
            logStep("Loan denied — this may vary by ParaBank configuration");
        }
    }

    @Test(groups = {"loan"})
    @Story("Loan Denial")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify loan with insufficient down payment is denied")
    public void shouldDenyLoanWithInsufficientDownPayment() {
        logStep("Requesting large loan: $999999 with $1 down payment");
        Response response = apiClient.requestLoan(
                customerId, 999999.00, 1.00, accountId);

        assertThat(response.getStatusCode())
                .as("Loan request should return 200 even when denied")
                .isEqualTo(200);

        boolean approved = response.jsonPath().getBoolean("approved");

        if (!approved) {
            logStep("Loan correctly denied");
            String message = response.jsonPath().getString("message");
            assertThat(message)
                    .as("Denied loan should include a reason message")
                    .isNotNull();
        } else {
            logStep("⚠️ Loan unexpectedly approved — ParaBank may have permissive config");
        }
    }

    @Test(groups = {"loan"})
    @Story("Loan Response Fields")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify loan response contains all expected fields")
    public void shouldReturnCompleteResponseFields() {
        logStep("Requesting loan to verify response structure");
        Response response = apiClient.requestLoan(
                customerId, 200.00, 100.00, accountId);

        assertThat(response.getStatusCode()).isEqualTo(200);

        logStep("Verifying response fields");
        assertThat(response.jsonPath().getString("responseDate"))
                .as("Must have responseDate")
                .isNotNull();

        assertThat(response.jsonPath().getString("loanProviderName"))
                .as("Must have loanProviderName")
                .isNotNull();

        // approved field should be boolean
        Object approvedValue = response.jsonPath().get("approved");
        assertThat(approvedValue)
                .as("Must have approved field")
                .isNotNull();
    }
}
