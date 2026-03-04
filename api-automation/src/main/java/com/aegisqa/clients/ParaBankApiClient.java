package com.aegisqa.clients;

import io.restassured.response.Response;

import static io.restassured.RestAssured.given;

/**
 * ParaBank API Client
 * 
 * Provides methods for interacting with the ParaBank REST API.
 * Uses JSON content negotiation by default to enable schema validation.
 * 
 * <p>ParaBank supports both XML and JSON via content negotiation.
 * All methods use {@code Accept: application/json} header to receive
 * JSON responses, which are compatible with our JSON Schema validators.</p>
 */
public class ParaBankApiClient extends BaseApiClient {

    private static ParaBankApiClient instance;

    private ParaBankApiClient() {
        super();
    }

    public static synchronized ParaBankApiClient getInstance() {
        if (instance == null) {
            instance = new ParaBankApiClient();
        }
        return instance;
    }

    // ── Authentication ──────────────────────────────────────

    /**
     * Login with username and password
     */
    public Response login(String username, String password) {
        return given()
                .spec(getJsonSpec())
                .queryParam("username", username)
                .queryParam("password", password)
                .when()
                .get("/bank/login/{username}/{password}", username, password);
    }

    // ── Customer Operations ─────────────────────────────────

    /**
     * Get customer details by ID
     */
    public Response getCustomer(int customerId) {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/customers/{customerId}", customerId);
    }

    /**
     * Update customer profile information.
     *
     * @param customerId Customer ID to update
     * @param firstName  First name
     * @param lastName   Last name
     * @param street     Street address
     * @param city       City
     * @param state      State
     * @param zipCode    Zip code
     * @param phone      Phone number
     * @param ssn        Social Security Number
     * @return Response from the update endpoint
     */
    public Response updateCustomer(int customerId, String firstName, String lastName,
                                    String street, String city, String state,
                                    String zipCode, String phone, String ssn) {
        return given()
                .spec(getJsonSpec())
                .queryParam("firstName", firstName)
                .queryParam("lastName", lastName)
                .queryParam("street", street)
                .queryParam("city", city)
                .queryParam("state", state)
                .queryParam("zipCode", zipCode)
                .queryParam("phoneNumber", phone)
                .queryParam("ssn", ssn)
                .when()
                .post("/bank/customers/update/{customerId}", customerId);
    }

    // ── Account Operations ──────────────────────────────────

    /**
     * Get all accounts for a customer
     */
    public Response getCustomerAccounts(int customerId) {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/customers/{customerId}/accounts", customerId);
    }

    /**
     * Get account details by ID
     */
    public Response getAccount(int accountId) {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/accounts/{accountId}", accountId);
    }

    /**
     * Get transactions for an account
     */
    public Response getAccountTransactions(int accountId) {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/accounts/{accountId}/transactions", accountId);
    }

    /**
     * Get a specific transaction by ID
     */
    public Response getTransaction(int transactionId) {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/transactions/{transactionId}", transactionId);
    }

    /**
     * Get transactions for an account filtered by amount
     */
    public Response getTransactionsByAmount(int accountId, double amount) {
        return given()
                .spec(getJsonSpec())
                .queryParam("amount", amount)
                .when()
                .get("/bank/accounts/{accountId}/transactions/amount/{amount}", accountId, amount);
    }

    /**
     * Create a new account
     * 
     * @param customerId    Owner customer ID
     * @param newAccountType Account type (0 = CHECKING, 1 = SAVINGS)
     * @param fromAccountId  Funding source account ID
     */
    public Response createAccount(int customerId, int newAccountType, int fromAccountId) {
        return given()
                .spec(getJsonSpec())
                .queryParam("customerId", customerId)
                .queryParam("newAccountType", newAccountType)
                .queryParam("fromAccountId", fromAccountId)
                .when()
                .post("/bank/createAccount");
    }

    // ── Transfer Operations ─────────────────────────────────

    /**
     * Transfer funds between accounts
     */
    public Response transfer(int fromAccountId, int toAccountId, double amount) {
        return given()
                .spec(getJsonSpec())
                .queryParam("fromAccountId", fromAccountId)
                .queryParam("toAccountId", toAccountId)
                .queryParam("amount", amount)
                .when()
                .post("/bank/transfer");
    }

    // ── Bill Payment Operations ─────────────────────────────

    /**
     * Pay a bill from an account
     */
    public Response payBill(int accountId, String payeeName, String address,
                            String city, String state, String zipCode,
                            String phone, String accountNumber, double amount) {
        return given()
                .spec(getJsonSpec())
                .queryParam("accountId", accountId)
                .queryParam("payeeName", payeeName)
                .queryParam("address", address)
                .queryParam("city", city)
                .queryParam("state", state)
                .queryParam("zipCode", zipCode)
                .queryParam("phoneNumber", phone)
                .queryParam("accountNumber", accountNumber)
                .queryParam("verifyAccount", accountNumber)
                .queryParam("amount", amount)
                .when()
                .post("/bank/billpay");
    }

    // ── Loan Operations ─────────────────────────────────────

    /**
     * Request a loan
     */
    public Response requestLoan(int customerId, double amount, double downPayment, int fromAccountId) {
        return given()
                .spec(getJsonSpec())
                .queryParam("customerId", customerId)
                .queryParam("amount", amount)
                .queryParam("downPayment", downPayment)
                .queryParam("fromAccountId", fromAccountId)
                .when()
                .post("/bank/requestLoan");
    }

    // ── Database Cleanup ────────────────────────────────────

    /**
     * Initialize/clean the ParaBank database.
     * Useful for test setup to ensure clean state.
     */
    public Response cleanDatabase() {
        return given()
                .spec(getJsonSpec())
                .when()
                .post("/bank/initializeDB");
    }

    // ── Health Check ────────────────────────────────────────

    /**
     * Check if ParaBank application is running.
     */
    public Response healthCheck() {
        return given()
                .spec(getJsonSpec())
                .when()
                .get("/bank/swagger-ui.html");
    }
}
