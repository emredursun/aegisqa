import { Pool, PoolConfig, QueryResult } from 'pg';
import { Timeouts } from '@shared/constants/timeouts';

/**
 * AegisQA Database Client
 * 
 * Provides a managed PostgreSQL connection pool for database testing.
 * Uses centralized timeout configuration from shared constants.
 * 
 * ## Features
 * - Connection pooling with configurable limits
 * - Automatic connection timeout handling
 * - Query helper methods (single row, value, existence checks)
 * - Graceful shutdown with pool draining
 * 
 * ## Usage
 * ```typescript
 * const db = new DatabaseClient();
 * await db.connect();
 * 
 * const result = await db.query('SELECT * FROM users WHERE id = $1', [1]);
 * console.log(result.rows);
 * 
 * await db.disconnect();
 * ```
 * 
 * ## Configuration
 * Environment variables (with defaults):
 * - `DB_HOST` — Database host (default: `localhost`)
 * - `DB_PORT` — Database port (default: `5432`)
 * - `DB_NAME` — Database name (default: `parabank`)
 * - `DB_USER` — Database user (default: `parabank_user`)
 * - `DB_PASSWORD` — Database password (**required** — no default for security)
 * 
 * @see {@link Timeouts} for timeout configuration
 */
export class DatabaseClient {
    private pool: Pool | null = null;
    private config: PoolConfig;

    constructor(overrides?: Partial<PoolConfig>) {
        this.config = {
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432', 10),
            database: process.env.DB_NAME || 'parabank',
            user: process.env.DB_USER || 'parabank_user',
            password: process.env.DB_PASSWORD,
            max: 5,
            idleTimeoutMillis: Timeouts.DB.IDLE,
            connectionTimeoutMillis: Timeouts.DB.CONNECTION,
            ...overrides,
        };

        if (!this.config.password) {
            throw new Error(
                '[DatabaseClient] DB_PASSWORD environment variable is required. ' +
                'Set it in .env or export it before running tests.'
            );
        }
    }

    /**
     * Initialize the connection pool.
     * Must be called before any queries.
     * 
     * @throws Error if connection fails within the configured timeout
     */
    async connect(): Promise<void> {
        if (this.pool) {
            return; // Already connected
        }

        this.pool = new Pool(this.config);

        // Verify connectivity with a test query
        const client = await this.pool.connect();
        try {
            await client.query('SELECT 1');
        } finally {
            client.release();
        }
    }

    /**
     * Execute a parameterized SQL query.
     * 
     * @param text - SQL query string with `$1`, `$2`, ... placeholders
     * @param params - Parameter values for the query
     * @returns QueryResult with rows, rowCount, etc.
     * 
     * @example
     * ```typescript
     * const result = await db.query(
     *   'SELECT * FROM accounts WHERE customer_id = $1 AND type = $2',
     *   [12345, 'CHECKING']
     * );
     * ```
     */
    async query<T extends Record<string, unknown> = Record<string, unknown>>(
        text: string,
        params?: unknown[]
    ): Promise<QueryResult<T>> {
        if (!this.pool) {
            throw new Error('[DatabaseClient] Not connected. Call connect() first.');
        }
        return this.pool.query<T>(text, params);
    }

    /**
     * Execute a query and return the first row, or null if no results.
     * 
     * @example
     * ```typescript
     * const user = await db.queryOne<User>(
     *   'SELECT * FROM users WHERE username = $1', ['john']
     * );
     * ```
     */
    async queryOne<T extends Record<string, unknown> = Record<string, unknown>>(
        text: string,
        params?: unknown[]
    ): Promise<T | null> {
        const result = await this.query<T>(text, params);
        return result.rows[0] ?? null;
    }

    /**
     * Execute a query and return a single scalar value.
     * 
     * @example
     * ```typescript
     * const count = await db.queryValue<number>(
     *   'SELECT COUNT(*) FROM accounts WHERE customer_id = $1', [12345]
     * );
     * ```
     */
    async queryValue<T = unknown>(
        text: string,
        params?: unknown[]
    ): Promise<T | null> {
        const result = await this.query(text, params);
        if (result.rows.length === 0) return null;
        const firstRow = result.rows[0];
        const keys = Object.keys(firstRow as Record<string, unknown>);
        return (firstRow as Record<string, unknown>)[keys[0]] as T;
    }

    /**
     * Check if any rows match the query.
     * 
     * @example
     * ```typescript
     * const exists = await db.exists(
     *   'SELECT 1 FROM users WHERE username = $1', ['john']
     * );
     * ```
     */
    async exists(text: string, params?: unknown[]): Promise<boolean> {
        const result = await this.query(text, params);
        return (result.rowCount ?? 0) > 0;
    }

    /**
     * Get the row count for a query.
     * 
     * @example
     * ```typescript
     * const count = await db.count(
     *   'SELECT * FROM transactions WHERE account_id = $1', [13344]
     * );
     * ```
     */
    async count(text: string, params?: unknown[]): Promise<number> {
        const result = await this.query(text, params);
        return result.rowCount ?? 0;
    }

    /**
     * Execute multiple queries within a transaction.
     * Automatically rolls back on error.
     * 
     * @example
     * ```typescript
     * await db.transaction(async (query) => {
     *   await query('INSERT INTO users (name) VALUES ($1)', ['test']);
     *   await query('INSERT INTO accounts (user_id) VALUES (currval(\'users_id_seq\'))');
     * });
     * ```
     */
    async transaction(
        fn: (query: (text: string, params?: unknown[]) => Promise<QueryResult>) => Promise<void>
    ): Promise<void> {
        if (!this.pool) {
            throw new Error('[DatabaseClient] Not connected. Call connect() first.');
        }

        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            await fn((text: string, params?: unknown[]) => client.query(text, params));
            await client.query('COMMIT');
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Gracefully close the connection pool.
     * Waits for active queries to complete before closing.
     */
    async disconnect(): Promise<void> {
        if (this.pool) {
            await this.pool.end();
            this.pool = null;
        }
    }

    /**
     * Check if the client is currently connected.
     */
    get isConnected(): boolean {
        return this.pool !== null;
    }

    /**
     * Get pool statistics (total, idle, waiting clients).
     * Useful for debugging connection issues.
     */
    get poolStats(): { total: number; idle: number; waiting: number } | null {
        if (!this.pool) return null;
        return {
            total: this.pool.totalCount,
            idle: this.pool.idleCount,
            waiting: this.pool.waitingCount,
        };
    }
}
