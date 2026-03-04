package com.aegisqa.config;

import io.github.cdimascio.dotenv.Dotenv;

/**
 * Configuration Manager
 * 
 * Centralized configuration management for API tests.
 * Loads values from environment variables and .env file.
 * 
 * <p><strong>SECURITY:</strong> Sensitive values (DB_PASSWORD) must be provided
 * via environment variables or {@code .env} file. No credential defaults are hardcoded.
 * See {@code .env.example} for the full list of required variables.</p>
 */
public class ConfigManager {
    
    private static ConfigManager instance;
    private final Dotenv dotenv;
    
    private ConfigManager() {
        dotenv = Dotenv.configure()
                .directory("../")
                .ignoreIfMissing()
                .load();
    }
    
    public static synchronized ConfigManager getInstance() {
        if (instance == null) {
            instance = new ConfigManager();
        }
        return instance;
    }
    
    /**
     * Get environment variable with fallback.
     * For non-sensitive configuration only.
     */
    public String get(String key, String defaultValue) {
        String value = dotenv.get(key);
        return value != null ? value : defaultValue;
    }
    
    /**
     * Get required environment variable (no default).
     * Throws if not set.
     */
    public String get(String key) {
        String value = dotenv.get(key);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException(
                    "Missing required config: " + key + 
                    ". Set it via environment variable or .env file. See .env.example for reference.");
        }
        return value;
    }
    
    /**
     * Get a sensitive/secret configuration value.
     * Always throws if not set — prevents accidental credential leaks.
     * 
     * @param key the environment variable name
     * @return the secret value
     * @throws IllegalStateException if the secret is not configured
     */
    public String getSecret(String key) {
        String value = dotenv.get(key);
        if (value == null || value.isBlank()) {
            throw new IllegalStateException(
                    "Missing required secret: " + key + 
                    ". Set it via environment variable or .env file. Never hardcode secrets.");
        }
        return value;
    }
    
    // ── Convenience Methods ──────────────────────────────────
    
    public String getParaBankApiUrl() {
        return get("PARABANK_API_URL", "http://localhost:8080/parabank/services");
    }
    
    public String getParaBankBaseUrl() {
        return get("PARABANK_URL", "http://localhost:8080/parabank");
    }
    
    public String getDbHost() {
        return get("DB_HOST", "localhost");
    }
    
    public int getDbPort() {
        return Integer.parseInt(get("DB_PORT", "5432"));
    }
    
    public String getDbName() {
        return get("DB_NAME", "aegisqa_test");
    }
    
    public String getDbUser() {
        return get("DB_USER", "aegisqa");
    }
    
    /**
     * SECURITY: No default value — password must come from environment.
     */
    public String getDbPassword() {
        return getSecret("DB_PASSWORD");
    }
    
    public String getDbConnectionString() {
        return String.format("jdbc:postgresql://%s:%d/%s",
                getDbHost(), getDbPort(), getDbName());
    }
}
