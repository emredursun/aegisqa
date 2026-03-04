package com.aegisqa.utils;

import io.restassured.module.jsv.JsonSchemaValidator;
import io.restassured.response.Response;
import org.hamcrest.Matcher;

import java.io.InputStream;

/**
 * Schema Validation Utility
 * 
 * Provides convenient methods for validating API responses
 * against JSON Schema definitions stored in test resources.
 * 
 * <p><strong>NOTE:</strong> ParaBank's REST API supports content negotiation.
 * Responses must be requested with {@code Accept: application/json} header
 * for JSON Schema validation to work. See {@link com.aegisqa.clients.BaseApiClient}.</p>
 * 
 * <p>Usage:</p>
 * <pre>
 * SchemaValidator.validateResponse(response, "customer-schema.json");
 * </pre>
 * 
 * <p>Or use the matcher directly:</p>
 * <pre>
 * response.then().body(SchemaValidator.matchesSchema("account-schema.json"));
 * </pre>
 */
public class SchemaValidator {

    private static final String SCHEMA_BASE_PATH = "/schemas/";

    /**
     * Validate a response body against a JSON schema file.
     * 
     * <p>The response must contain a JSON body. If the API returns XML,
     * configure the request with {@code Accept: application/json} header.</p>
     * 
     * @param response   The REST Assured response to validate
     * @param schemaFile The schema file name (e.g., "customer-schema.json")
     * @throws AssertionError if the response does not match the schema
     */
    public static void validateResponse(Response response, String schemaFile) {
        String contentType = response.getContentType();
        if (contentType != null && contentType.contains("xml")) {
            throw new IllegalStateException(
                    "Cannot validate XML response against JSON Schema. " +
                    "Response Content-Type is '" + contentType + "'. " +
                    "Ensure the request includes 'Accept: application/json' header. " +
                    "See BaseApiClient.getJsonSpec().");
        }

        response.then()
                .assertThat()
                .body(matchesSchema(schemaFile));
    }

    /**
     * Get a Hamcrest matcher for JSON schema validation
     * 
     * @param schemaFile The schema file name (e.g., "account-schema.json")
     * @return Hamcrest matcher for use in assertions
     */
    public static Matcher<?> matchesSchema(String schemaFile) {
        String schemaPath = SCHEMA_BASE_PATH + schemaFile;
        InputStream schemaStream = SchemaValidator.class.getResourceAsStream(schemaPath);

        if (schemaStream == null) {
            throw new IllegalArgumentException(
                    "Schema file not found: " + schemaPath + 
                    ". Available schemas should be in src/test/resources/schemas/");
        }

        return JsonSchemaValidator.matchesJsonSchema(schemaStream);
    }

    /**
     * Available schema files for reference
     */
    public static class Schemas {
        public static final String CUSTOMER = "customer-schema.json";
        public static final String ACCOUNT = "account-schema.json";
        public static final String ACCOUNTS_LIST = "accounts-list-schema.json";
        public static final String TRANSACTION = "transaction-schema.json";
        public static final String TRANSFER = "transfer-schema.json";

        private Schemas() {
            // Utility class
        }
    }
}
