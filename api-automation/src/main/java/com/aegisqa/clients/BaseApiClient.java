package com.aegisqa.clients;

import com.aegisqa.config.ConfigManager;
import io.qameta.allure.restassured.AllureRestAssured;
import io.restassured.RestAssured;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.filter.log.RequestLoggingFilter;
import io.restassured.filter.log.ResponseLoggingFilter;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;

/**
 * Base API Client
 * 
 * Provides shared configuration and request specifications
 * for all API clients in the framework.
 * 
 * <p>Supports both JSON and XML content negotiation via
 * {@link #getJsonSpec()} and {@link #getXmlSpec()} respectively.
 * JSON is the default for new tests to enable schema validation.</p>
 */
public abstract class BaseApiClient {

    protected final String baseUrl;

    protected BaseApiClient() {
        ConfigManager config = ConfigManager.getInstance();
        this.baseUrl = config.getParaBankApiUrl();

        // Global REST Assured configuration
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    }

    /**
     * Get a JSON request specification.
     * Use this for endpoints where you need JSON Schema validation.
     * 
     * <p>ParaBank supports content negotiation — setting
     * {@code Accept: application/json} returns JSON responses.</p>
     */
    protected RequestSpecification getJsonSpec() {
        return new RequestSpecBuilder()
                .setBaseUri(baseUrl)
                .setContentType(ContentType.JSON)
                .setAccept(ContentType.JSON)
                .addFilter(new AllureRestAssured())
                .addFilter(new RequestLoggingFilter())
                .addFilter(new ResponseLoggingFilter())
                .build();
    }

    /**
     * Get an XML request specification.
     * Use this for endpoints that only support XML or when XML is preferred.
     */
    protected RequestSpecification getXmlSpec() {
        return new RequestSpecBuilder()
                .setBaseUri(baseUrl)
                .setContentType(ContentType.XML)
                .setAccept(ContentType.XML)
                .addFilter(new AllureRestAssured())
                .addFilter(new RequestLoggingFilter())
                .addFilter(new ResponseLoggingFilter())
                .build();
    }

    /**
     * Get the default request specification.
     * Defaults to JSON for schema validation compatibility.
     */
    protected RequestSpecification getDefaultSpec() {
        return getJsonSpec();
    }
}
