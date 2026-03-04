package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Bill Pay API Tests
 *
 * <p>Test suite for ParaBank bill payment API endpoints.
 * Covers successful payments, validation, and error scenarios.</p>
 *
 * @see com.aegisqa.clients.ParaBankApiClient
 */
@Epic("ParaBank API")
@Feature("Bill Payment")
public class BillPayApiTest extends BaseApiTest {

    private int customerId;
    private int accountId;

    @BeforeClass
    @Override
    public void classSetup() {
        super.classSetup();

        Response loginResponse = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        assertThat(loginResponse.getStatusCode())
                .as("Login must succeed for bill pay tests")
                .isEqualTo(200);

        customerId = loginResponse.jsonPath().getInt("id");

        Response accountsResponse = apiClient.getCustomerAccounts(customerId);
        assertThat(accountsResponse.getStatusCode())
                .as("Must retrieve accounts for bill pay tests")
                .isEqualTo(200);

        accountId = accountsResponse.jsonPath().getInt("[0].id");
    }

    // ── Successful Bill Payment ────────────────────────────

    @Test(groups = {"smoke", "billpay"})
    @Story("Pay Bill")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify successful bill payment with valid payee information")
    public void shouldPayBillSuccessfully() {
        logStep("Paying bill of $100 to Electric Company");
        Response response = apiClient.payBill(
                accountId,
                "Electric Company",
                "123 Power Ave",
                "Springfield",
                "IL",
                "62704",
                "555-0100",
                "54321",
                100.00
        );

        assertThat(response.getStatusCode())
                .as("Bill payment should return 200")
                .isEqualTo(200);

        assertThat(response.getContentType())
                .as("Response must be JSON")
                .contains("json");

        logStep("Verifying payment confirmation");
        assertThat(response.jsonPath().getString("payeeName"))
                .as("Confirmation must include payee name")
                .isEqualTo("Electric Company");

        assertThat(response.jsonPath().getDouble("amount"))
                .as("Confirmation must include correct amount")
                .isEqualTo(100.00);
    }

    @Test(groups = {"billpay"})
    @Story("Pay Bill - Minimum Amount")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify bill payment with minimum amount ($0.01)")
    public void shouldPayBillWithMinimumAmount() {
        logStep("Paying bill of $0.01 (minimum amount)");
        Response response = apiClient.payBill(
                accountId,
                "Micro Payment Corp",
                "1 Penny Lane",
                "Smallville",
                "KS",
                "66002",
                "555-0001",
                "11111",
                0.01
        );

        assertThat(response.getStatusCode())
                .as("Minimum amount payment should return 200")
                .isEqualTo(200);
    }

    @Test(groups = {"billpay"})
    @Story("Pay Bill - Large Amount")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify bill payment with large amount")
    public void shouldPayBillWithLargeAmount() {
        logStep("Paying bill of $9999.99 (large amount)");
        Response response = apiClient.payBill(
                accountId,
                "Premium Services Inc",
                "999 Luxury Blvd",
                "Beverly Hills",
                "CA",
                "90210",
                "555-9999",
                "99999",
                9999.99
        );

        assertThat(response.getStatusCode())
                .as("Large amount payment should return 200")
                .isEqualTo(200);
    }

    // ── Bill Payment Verification ──────────────────────────

    @Test(groups = {"billpay"})
    @Story("Payment Confirmation Fields")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify bill payment response contains all expected confirmation fields")
    public void shouldReturnCompleteConfirmation() {
        logStep("Paying bill and verifying confirmation structure");
        Response response = apiClient.payBill(
                accountId,
                "Water Utility",
                "456 Hydro St",
                "Riverdale",
                "NY",
                "10471",
                "555-0200",
                "67890",
                75.50
        );

        assertThat(response.getStatusCode()).isEqualTo(200);

        logStep("Verifying confirmation fields");
        assertThat(response.jsonPath().getString("payeeName"))
                .as("Must include payee name")
                .isNotNull();

        assertThat(response.jsonPath().get("amount"))
                .as("Must include payment amount")
                .isNotNull();

        assertThat(response.jsonPath().getInt("accountId"))
                .as("Must include source account ID")
                .isEqualTo(accountId);
    }

    // ── Account Balance Impact ─────────────────────────────

    @Test(groups = {"billpay"})
    @Story("Balance After Payment")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify account balance decreases after bill payment")
    public void shouldDecreaseBalanceAfterPayment() {
        logStep("Getting initial account balance");
        Response accountBefore = apiClient.getAccount(accountId);
        assertThat(accountBefore.getStatusCode()).isEqualTo(200);
        double balanceBefore = accountBefore.jsonPath().getDouble("balance");

        double paymentAmount = 25.00;
        logStep("Paying bill of $" + paymentAmount);
        Response payResponse = apiClient.payBill(
                accountId,
                "Gas Company",
                "789 Fuel Rd",
                "Houston",
                "TX",
                "77001",
                "555-0300",
                "13579",
                paymentAmount
        );
        assertThat(payResponse.getStatusCode()).isEqualTo(200);

        logStep("Verifying balance decreased");
        Response accountAfter = apiClient.getAccount(accountId);
        assertThat(accountAfter.getStatusCode()).isEqualTo(200);
        double balanceAfter = accountAfter.jsonPath().getDouble("balance");

        assertThat(balanceAfter)
                .as("Balance should decrease by payment amount (was $%.2f, paid $%.2f)",
                        balanceBefore, paymentAmount)
                .isLessThan(balanceBefore);
    }
}
