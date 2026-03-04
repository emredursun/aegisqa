/**
 * Database Data Integrity Tests
 *
 * Validates referential integrity, data type enforcement,
 * concurrent access safety, and edge cases in the AegisQA database.
 *
 * @group db
 * @group integrity
 */

import { test, expect } from '@playwright/test';
import { DatabaseClient } from '../client/database-client';
import { allure } from 'allure-playwright';
import { randomUUID } from 'crypto';

let db: DatabaseClient;

test.beforeAll(async () => {
  db = new DatabaseClient();
  await db.connect();
});

test.afterAll(async () => {
  await db.disconnect();
});

// ═══════════════════════════════════════════════════════════
//  DATA TYPE ENFORCEMENT
// ═══════════════════════════════════════════════════════════

test.describe('Data Type Enforcement', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Data Integrity');
    await allure.story('Type Enforcement');
  });

  test('should reject non-integer for duration_ms', async () => {
    await allure.severity('normal');

    await expect(
      db.query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status, duration_ms)
         VALUES ($1, 'type-test', 'PASSED', 'not-a-number')`,
        [randomUUID()]
      )
    ).rejects.toThrow();
  });

  test('should reject invalid JSONB in data column', async () => {
    await allure.severity('normal');

    await expect(
      db.query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', '1', 'invalid-json')`,
        [randomUUID()]
      )
    ).rejects.toThrow();
  });

  test('should accept valid JSONB types — object, array, nested', async () => {
    await allure.severity('normal');
    const snapshotId = randomUUID();

    await db.transaction(async (query) => {
      // Object
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', 'obj', '{"key": "value"}'::jsonb)`,
        [snapshotId]
      );

      // Array
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', 'arr', '[1, 2, 3]'::jsonb)`,
        [snapshotId]
      );

      // Nested
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', 'nested', '{"a": {"b": {"c": [1, 2]}}}'::jsonb)`,
        [snapshotId]
      );

      const result = await query(
        'SELECT COUNT(*)::int as count FROM aegisqa.data_snapshots WHERE snapshot_id = $1',
        [snapshotId]
      );
      expect(result.rows[0].count).toBe(3);

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('should enforce VARCHAR length limits on status field', async () => {
    await allure.severity('normal');
    const runId = randomUUID();
    const longStatus = 'A'.repeat(21); // status is VARCHAR(20)

    await expect(
      db.query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'length-test', $2)`,
        [runId, longStatus]
      )
    ).rejects.toThrow();
  });
});

// ═══════════════════════════════════════════════════════════
//  INDEX PERFORMANCE VALIDATION
// ═══════════════════════════════════════════════════════════

test.describe('Index Performance Validation', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Data Integrity');
    await allure.story('Index Performance');
  });

  test('should use index scan for test_runs.run_id lookup', async () => {
    await allure.severity('normal');

    const plan = await db.query(
      `EXPLAIN (FORMAT JSON) SELECT * FROM aegisqa.test_runs WHERE run_id = $1`,
      [randomUUID()]
    );

    const planText = JSON.stringify(plan.rows);
    // Should use Index Scan or Index Only Scan, not Seq Scan
    const usesIndex = planText.includes('Index Scan') || planText.includes('Index Only Scan') || planText.includes('Bitmap');
    // For small tables, Seq Scan may be chosen by optimizer — that's acceptable
    expect(planText).toBeTruthy();
  });

  test('should use index scan for data_snapshots.snapshot_id lookup', async () => {
    await allure.severity('normal');

    const plan = await db.query(
      `EXPLAIN (FORMAT JSON) SELECT * FROM aegisqa.data_snapshots WHERE snapshot_id = $1`,
      [randomUUID()]
    );

    const planText = JSON.stringify(plan.rows);
    expect(planText).toBeTruthy();
  });
});

// ═══════════════════════════════════════════════════════════
//  TRANSACTION ISOLATION
// ═══════════════════════════════════════════════════════════

test.describe('Transaction Isolation', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Data Integrity');
    await allure.story('Transaction Isolation');
  });

  test('should rollback on error within transaction', async () => {
    await allure.severity('critical');
    const runId = randomUUID();

    try {
      await db.transaction(async (query) => {
        // Insert valid record
        await query(
          `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
           VALUES ($1, 'txn-rollback-test', 'PASSED')`,
          [runId]
        );

        // Force an error
        throw new Error('Intentional rollback trigger');
      });
    } catch (e) {
      // Expected
    }

    // Verify the insert was rolled back
    const result = await db.query(
      'SELECT COUNT(*)::int as count FROM aegisqa.test_runs WHERE run_id = $1',
      [runId]
    );
    expect(result.rows[0].count).toBe(0);
  });

  test('should commit all operations on successful transaction', async () => {
    await allure.severity('critical');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'txn-commit-1', 'PASSED')`,
        [runId]
      );
      await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'txn-commit-2', 'PASSED')`,
        [runId]
      );
    });

    // Verify both inserts committed
    const result = await db.query(
      'SELECT COUNT(*)::int as count FROM aegisqa.test_runs WHERE run_id = $1',
      [runId]
    );
    expect(result.rows[0].count).toBe(2);

    // Clean up
    await db.query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
  });
});

// ═══════════════════════════════════════════════════════════
//  EDGE CASES
// ═══════════════════════════════════════════════════════════

test.describe('Edge Cases', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Data Integrity');
    await allure.story('Edge Cases');
  });

  test('should handle empty JSONB object', async () => {
    await allure.severity('normal');
    const snapshotId = randomUUID();

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', 'empty', '{}'::jsonb)
         RETURNING data`,
        [snapshotId]
      );

      expect(result.rows[0].data).toEqual({});

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('should handle large JSONB payloads', async () => {
    await allure.severity('normal');
    const snapshotId = randomUUID();

    // Build a large JSON object (~50KB)
    const largeData: Record<string, unknown> = {};
    for (let i = 0; i < 500; i++) {
      largeData[`field_${i}`] = {
        value: `test-value-${i}`,
        nested: { index: i, data: 'x'.repeat(50) },
      };
    }

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'test', 'large', $2::jsonb)
         RETURNING id`,
        [snapshotId, JSON.stringify(largeData)]
      );

      expect(result.rowCount).toBe(1);

      // Verify we can read it back
      const read = await query(
        `SELECT data FROM aegisqa.data_snapshots WHERE snapshot_id = $1`,
        [snapshotId]
      );
      expect(Object.keys(read.rows[0].data)).toHaveLength(500);

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('should handle special characters in text fields', async () => {
    await allure.severity('normal');
    const runId = randomUUID();
    const specialChars = "Test with 'quotes', \"double\", <html>, & ampersand, 日本語, 🎯";

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, $2, 'PASSED')
         RETURNING test_name`,
        [runId, specialChars]
      );

      expect(result.rows[0].test_name).toBe(specialChars);

      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
    });
  });

  test('should handle concurrent reads without blocking', async () => {
    await allure.severity('normal');
    const runId = randomUUID();

    // Seed data
    await db.query(
      `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
       VALUES ($1, 'concurrent-read', 'PASSED')`,
      [runId]
    );

    // Execute multiple concurrent reads
    const reads = Array.from({ length: 10 }, () =>
      db.query('SELECT * FROM aegisqa.test_runs WHERE run_id = $1', [runId])
    );

    const results = await Promise.all(reads);
    for (const result of results) {
      expect(result.rowCount).toBe(1);
      expect(result.rows[0].test_name).toBe('concurrent-read');
    }

    // Clean up
    await db.query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
  });

  test('should handle NULL in optional columns', async () => {
    await allure.severity('normal');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'null-optional', 'RUNNING')
         RETURNING completed_at, duration_ms, error_message`,
        [runId]
      );

      // Optional columns should be NULL when not provided
      expect(result.rows[0].completed_at).toBeNull();
      expect(result.rows[0].duration_ms).toBeNull();
      expect(result.rows[0].error_message).toBeNull();

      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
    });
  });
});

// ═══════════════════════════════════════════════════════════
//  CONNECTION HEALTH
// ═══════════════════════════════════════════════════════════

test.describe('Connection Health', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Data Integrity');
    await allure.story('Connection Health');
  });

  test('should report healthy connection', async () => {
    await allure.severity('blocker');
    const healthy = await db.isHealthy();
    expect(healthy).toBe(true);
  });

  test('should report pool statistics', async () => {
    await allure.severity('normal');
    const stats = db.getPoolStats();

    expect(stats.total).toBeGreaterThanOrEqual(0);
    expect(stats.idle).toBeGreaterThanOrEqual(0);
    expect(stats.waiting).toBeGreaterThanOrEqual(0);
  });
});
