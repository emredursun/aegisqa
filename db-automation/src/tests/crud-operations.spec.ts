/**
 * Database CRUD Operations Tests
 *
 * Validates Create, Read, Update, Delete operations against the AegisQA
 * database tables. Each test runs within a transaction that is rolled back
 * on completion, ensuring zero side effects between test runs.
 *
 * @group db
 * @group crud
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
//  TEST RUNS TABLE — CRUD
// ═══════════════════════════════════════════════════════════

test.describe('test_runs — CRUD Operations', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('CRUD Operations');
    await allure.story('test_runs');
  });

  test('CREATE — should insert a new test run record', async () => {
    await allure.severity('critical');
    const runId = randomUUID();
    const testName = `crud-test-create-${Date.now()}`;

    const result = await db.transaction(async (query) => {
      const insert = await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status, started_at)
         VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
         RETURNING id, run_id, test_name, status`,
        [runId, testName, 'RUNNING']
      );

      expect(insert.rowCount).toBe(1);
      expect(insert.rows[0].run_id).toBe(runId);
      expect(insert.rows[0].test_name).toBe(testName);
      expect(insert.rows[0].status).toBe('RUNNING');

      // Clean up within same transaction
      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
      return insert.rows[0];
    });

    expect(result).toBeDefined();
    expect(result.run_id).toBe(runId);
  });

  test('READ — should query test runs by run_id', async () => {
    await allure.severity('critical');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      // Seed data
      await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'read-test-1', 'PASSED'),
                ($1, 'read-test-2', 'FAILED'),
                ($1, 'read-test-3', 'PASSED')`,
        [runId]
      );

      // Read
      const result = await query(
        `SELECT test_name, status FROM aegisqa.test_runs
         WHERE run_id = $1 ORDER BY test_name`,
        [runId]
      );

      expect(result.rowCount).toBe(3);
      expect(result.rows[0].test_name).toBe('read-test-1');
      expect(result.rows[0].status).toBe('PASSED');
      expect(result.rows[1].status).toBe('FAILED');

      // Clean up
      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
    });
  });

  test('UPDATE — should update test run status and completion time', async () => {
    await allure.severity('critical');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      // Create
      await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status, started_at)
         VALUES ($1, 'update-test', 'RUNNING', CURRENT_TIMESTAMP)`,
        [runId]
      );

      // Update
      const updated = await query(
        `UPDATE aegisqa.test_runs
         SET status = 'PASSED',
             completed_at = CURRENT_TIMESTAMP,
             duration_ms = 1500
         WHERE run_id = $1 AND test_name = 'update-test'
         RETURNING status, duration_ms, completed_at`,
        [runId]
      );

      expect(updated.rowCount).toBe(1);
      expect(updated.rows[0].status).toBe('PASSED');
      expect(updated.rows[0].duration_ms).toBe(1500);
      expect(updated.rows[0].completed_at).not.toBeNull();

      // Clean up
      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
    });
  });

  test('DELETE — should remove test run records', async () => {
    await allure.severity('critical');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      // Create
      await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'delete-test-1', 'PASSED'),
                ($1, 'delete-test-2', 'PASSED')`,
        [runId]
      );

      // Verify exists
      const before = await query(
        'SELECT COUNT(*)::int as count FROM aegisqa.test_runs WHERE run_id = $1',
        [runId]
      );
      expect(before.rows[0].count).toBe(2);

      // Delete
      const deleted = await query(
        'DELETE FROM aegisqa.test_runs WHERE run_id = $1',
        [runId]
      );
      expect(deleted.rowCount).toBe(2);

      // Verify gone
      const after = await query(
        'SELECT COUNT(*)::int as count FROM aegisqa.test_runs WHERE run_id = $1',
        [runId]
      );
      expect(after.rows[0].count).toBe(0);
    });
  });

  test('CREATE — should reject NULL on required columns', async () => {
    await allure.severity('normal');

    // run_id is NOT NULL — should fail
    await expect(
      db.query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES (NULL, 'null-test', 'PASSED')`
      )
    ).rejects.toThrow();
  });

  test('CREATE — should auto-generate id and started_at defaults', async () => {
    await allure.severity('normal');
    const runId = randomUUID();

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.test_runs (run_id, test_name, status)
         VALUES ($1, 'defaults-test', 'PASSED')
         RETURNING id, started_at`,
        [runId]
      );

      expect(result.rows[0].id).toBeGreaterThan(0);
      expect(result.rows[0].started_at).not.toBeNull();

      await query('DELETE FROM aegisqa.test_runs WHERE run_id = $1', [runId]);
    });
  });
});

// ═══════════════════════════════════════════════════════════
//  DATA SNAPSHOTS TABLE — CRUD
// ═══════════════════════════════════════════════════════════

test.describe('data_snapshots — CRUD Operations', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('CRUD Operations');
    await allure.story('data_snapshots');
  });

  test('CREATE — should insert a snapshot with JSONB data', async () => {
    await allure.severity('critical');
    const snapshotId = randomUUID();
    const testData = {
      accountId: 12345,
      balance: 1500.50,
      type: 'CHECKING',
      transactions: [
        { id: 1, amount: 100, description: 'Deposit' },
        { id: 2, amount: -50, description: 'Withdrawal' },
      ],
    };

    await db.transaction(async (query) => {
      const result = await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'accounts', '12345', $2::jsonb)
         RETURNING id, snapshot_id, data`,
        [snapshotId, JSON.stringify(testData)]
      );

      expect(result.rowCount).toBe(1);
      expect(result.rows[0].snapshot_id).toBe(snapshotId);
      expect(result.rows[0].data).toEqual(testData);

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('READ — should query JSONB fields with operators', async () => {
    await allure.severity('critical');
    const snapshotId = randomUUID();

    await db.transaction(async (query) => {
      // Insert test data
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES 
           ($1, 'accounts', '100', '{"type": "CHECKING", "balance": 1000}'::jsonb),
           ($1, 'accounts', '101', '{"type": "SAVINGS", "balance": 5000}'::jsonb),
           ($1, 'accounts', '102', '{"type": "CHECKING", "balance": 250}'::jsonb)`,
        [snapshotId]
      );

      // Query using JSONB operator
      const checkingAccounts = await query(
        `SELECT record_id, data->>'balance' as balance
         FROM aegisqa.data_snapshots
         WHERE snapshot_id = $1 AND data->>'type' = 'CHECKING'
         ORDER BY record_id`,
        [snapshotId]
      );

      expect(checkingAccounts.rowCount).toBe(2);
      expect(checkingAccounts.rows[0].record_id).toBe('100');
      expect(checkingAccounts.rows[1].record_id).toBe('102');

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('UPDATE — should update JSONB data partially', async () => {
    await allure.severity('normal');
    const snapshotId = randomUUID();

    await db.transaction(async (query) => {
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES ($1, 'accounts', '200', '{"type": "CHECKING", "balance": 1000, "status": "ACTIVE"}'::jsonb)`,
        [snapshotId]
      );

      // Update using jsonb_set
      const updated = await query(
        `UPDATE aegisqa.data_snapshots
         SET data = jsonb_set(data, '{balance}', '2500'::jsonb)
         WHERE snapshot_id = $1 AND record_id = '200'
         RETURNING data`,
        [snapshotId]
      );

      expect(updated.rows[0].data.balance).toBe(2500);
      expect(updated.rows[0].data.type).toBe('CHECKING'); // unchanged
      expect(updated.rows[0].data.status).toBe('ACTIVE'); // unchanged

      await query('DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1', [snapshotId]);
    });
  });

  test('DELETE — should cascade-delete by snapshot_id', async () => {
    await allure.severity('normal');
    const snapshotId = randomUUID();

    await db.transaction(async (query) => {
      // Insert multiple records for same snapshot
      await query(
        `INSERT INTO aegisqa.data_snapshots (snapshot_id, table_name, record_id, data)
         VALUES 
           ($1, 'accounts', '300', '{"balance": 100}'::jsonb),
           ($1, 'accounts', '301', '{"balance": 200}'::jsonb),
           ($1, 'transactions', '400', '{"amount": 50}'::jsonb)`,
        [snapshotId]
      );

      const deleted = await query(
        'DELETE FROM aegisqa.data_snapshots WHERE snapshot_id = $1',
        [snapshotId]
      );

      expect(deleted.rowCount).toBe(3);
    });
  });
});
