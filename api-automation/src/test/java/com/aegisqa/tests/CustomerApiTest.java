package com.aegisqa.tests;

import com.aegisqa.base.BaseApiTest;
import io.qameta.allure.*;
import io.restassured.response.Response;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Customer API Tests
 *
 * <p>Test suite for ParaBank customer management API endpoints.
 * Covers customer retrieval, profile updates, and validation.</p>
 *
 * @see com.aegisqa.clients.ParaBankApiClient
 */
@Epic("ParaBank API")
@Feature("Customer Management")
public class CustomerApiTest extends BaseApiTest {

    private int customerId;

    @BeforeClass
    @Override
    public void classSetup() {
        super.classSetup();

        Response loginResponse = apiClient.login(TEST_USERNAME, TEST_PASSWORD);
        assertThat(loginResponse.getStatusCode())
                .as("Login must succeed for customer tests")
                .isEqualTo(200);

        customerId = loginResponse.jsonPath().getInt("id");
    }

    // ── Customer Retrieval ─────────────────────────────────

    @Test(groups = {"smoke", "customer"})
    @Story("Get Customer")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify customer profile retrieval returns correct data")
    public void shouldRetrieveCustomerProfile() {
        logStep("Fetching customer profile for ID: " + customerId);
        Response response = apiClient.getCustomer(customerId);

        assertThat(response.getStatusCode())
                .as("GET customer should return 200")
                .isEqualTo(200);

        assertThat(response.getContentType())
                .as("Response must be JSON")
                .contains("json");

        logStep("Verifying customer profile fields");
        assertThat(response.jsonPath().getInt("id"))
                .as("Customer ID must match requested ID")
                .isEqualTo(customerId);

        assertThat(response.jsonPath().getString("firstName"))
                .as("Customer must have a first name")
                .isNotEmpty();

        assertThat(response.jsonPath().getString("lastName"))
                .as("Customer must have a last name")
                .isNotEmpty();
    }

    @Test(groups = {"customer"})
    @Story("Customer Address")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify customer profile includes address information")
    public void shouldIncludeAddressInProfile() {
        logStep("Fetching customer address for ID: " + customerId);
        Response response = apiClient.getCustomer(customerId);

        assertThat(response.getStatusCode()).isEqualTo(200);

        logStep("Verifying address fields");
        assertThat(response.jsonPath().get("address"))
                .as("Customer must have address object")
                .isNotNull();

        assertThat(response.jsonPath().getString("address.street"))
                .as("Address must have street")
                .isNotNull();

        assertThat(response.jsonPath().getString("address.city"))
                .as("Address must have city")
                .isNotNull();

        assertThat(response.jsonPath().getString("address.state"))
                .as("Address must have state")
                .isNotNull();

        assertThat(response.jsonPath().getString("address.zipCode"))
                .as("Address must have zip code")
                .isNotNull();
    }

    // ── Customer Accounts Relationship ─────────────────────

    @Test(groups = {"customer"})
    @Story("Customer Accounts")
    @Severity(SeverityLevel.CRITICAL)
    @Description("Verify customer accounts endpoint returns valid account list")
    public void shouldRetrieveCustomerAccounts() {
        logStep("Fetching accounts for customer ID: " + customerId);
        Response response = apiClient.getCustomerAccounts(customerId);

        assertThat(response.getStatusCode())
                .as("GET customer accounts should return 200")
                .isEqualTo(200);

        assertThat(response.getContentType())
                .as("Response must be JSON")
                .contains("json");

        int accountCount = response.jsonPath().getList("$").size();
        logStep("Found " + accountCount + " accounts");

        assertThat(accountCount)
                .as("Customer must have at least one account")
                .isGreaterThanOrEqualTo(1);

        // Verify first account structure
        assertThat(response.jsonPath().getInt("[0].id"))
                .as("Account must have valid ID")
                .isGreaterThan(0);

        assertThat(response.jsonPath().getInt("[0].customerId"))
                .as("Account must belong to the correct customer")
                .isEqualTo(customerId);
    }

    // ── Negative Cases ─────────────────────────────────────

    @Test(groups = {"customer", "negative"})
    @Story("Invalid Customer")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify error response for non-existent customer ID")
    public void shouldReturnErrorForInvalidCustomerId() {
        int invalidId = 999999;

        logStep("Fetching non-existent customer ID: " + invalidId);
        Response response = apiClient.getCustomer(invalidId);

        assertThat(response.getStatusCode())
                .as("Non-existent customer should return error status")
                .isIn(400, 404, 500);
    }

    @Test(groups = {"customer", "negative"})
    @Story("Invalid Customer Accounts")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify error response for accounts of non-existent customer")
    public void shouldReturnErrorForInvalidCustomerAccounts() {
        int invalidId = 999999;

        logStep("Fetching accounts for non-existent customer ID: " + invalidId);
        Response response = apiClient.getCustomerAccounts(invalidId);

        assertThat(response.getStatusCode())
                .as("Non-existent customer accounts should return error status")
                .isIn(400, 404, 500);
    }

    // ── Customer Profile Update ────────────────────────────

    @Test(groups = {"customer"})
    @Story("Update Customer")
    @Severity(SeverityLevel.NORMAL)
    @Description("Verify customer profile update endpoint exists and responds")
    public void shouldUpdateCustomerProfile() {
        logStep("Updating customer profile for ID: " + customerId);
        Response response = apiClient.updateCustomer(
                customerId,
                "John", "Smith",
                "101 E Huntington Dr", "Monrovia", "CA", "91016",
                "555-1234", "123-45-6789"
        );

        // ParaBank may return 200 or other status for update
        assertThat(response.getStatusCode())
                .as("Update customer should return success status")
                .isIn(200, 204);
    }
}
