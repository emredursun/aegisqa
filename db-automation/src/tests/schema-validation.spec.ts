import { test, expect } from '@playwright/test';
import { DatabaseClient } from '../client/database-client';
import { allure } from 'allure-playwright';

/**
 * Database Schema Validation Tests
 * 
 * Validates that the AegisQA database schema is correctly initialized
 * and all required tables, columns, indexes, and constraints exist.
 * 
 * @group db
 * @group schema
 */

let db: DatabaseClient;

test.beforeAll(async () => {
  db = new DatabaseClient();
  await db.connect();
});

test.afterAll(async () => {
  await db.disconnect();
});

test.describe('Database Schema Validation', () => {
  test.beforeEach(async () => {
    await allure.epic('Database');
    await allure.feature('Schema Validation');
  });

  // ── Schema Existence ───────────────────────────────────

  test('should have aegisqa schema', async () => {
    await allure.story('Schema');
    await allure.severity('blocker');

    const result = await db.query(
      `SELECT schema_name FROM information_schema.schemata WHERE schema_name = $1`,
      ['aegisqa']
    );

    expect(result.rowCount).toBe(1);
  });

  // ── Table Existence ────────────────────────────────────

  test('should have test_runs table', async () => {
    await allure.story('Tables');
    await allure.severity('critical');

    const result = await db.query(
      `SELECT table_name FROM information_schema.tables 
       WHERE table_schema = 'aegisqa' AND table_name = $1`,
      ['test_runs']
    );

    expect(result.rowCount).toBe(1);
  });

  test('should have data_snapshots table', async () => {
    await allure.story('Tables');
    await allure.severity('critical');

    const result = await db.query(
      `SELECT table_name FROM information_schema.tables 
       WHERE table_schema = 'aegisqa' AND table_name = $1`,
      ['data_snapshots']
    );

    expect(result.rowCount).toBe(1);
  });

  // ── Column Validation ──────────────────────────────────

  test('should have correct columns in test_runs table', async () => {
    await allure.story('Columns');
    await allure.severity('critical');

    const result = await db.query(
      `SELECT column_name, data_type, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'aegisqa' AND table_name = 'test_runs'
       ORDER BY ordinal_position`
    );

    const columns = result.rows.map((r: any) => r.column_name);
    
    expect(columns).toContain('id');
    expect(columns).toContain('run_id');
    expect(columns).toContain('test_name');
    expect(columns).toContain('status');
    expect(columns).toContain('started_at');
    expect(columns).toContain('completed_at');
    expect(columns).toContain('duration_ms');
    expect(columns).toContain('error_message');
  });

  test('should have correct columns in data_snapshots table', async () => {
    await allure.story('Columns');
    await allure.severity('critical');

    const result = await db.query(
      `SELECT column_name, data_type
       FROM information_schema.columns
       WHERE table_schema = 'aegisqa' AND table_name = 'data_snapshots'
       ORDER BY ordinal_position`
    );

    const columns = result.rows.map((r: any) => r.column_name);
    
    expect(columns).toContain('id');
    expect(columns).toContain('snapshot_id');
    expect(columns).toContain('table_name');
    expect(columns).toContain('record_id');
    expect(columns).toContain('data');
    expect(columns).toContain('captured_at');
  });

  test('should have JSONB type for data column in snapshots', async () => {
    await allure.story('Data Types');
    await allure.severity('normal');

    const result = await db.queryOne(
      `SELECT data_type FROM information_schema.columns
       WHERE table_schema = 'aegisqa' 
       AND table_name = 'data_snapshots' 
       AND column_name = 'data'`
    );

    expect(result).not.toBeNull();
    expect((result as any).data_type).toBe('jsonb');
  });

  // ── Index Validation ───────────────────────────────────

  test('should have index on test_runs.run_id', async () => {
    await allure.story('Indexes');
    await allure.severity('normal');

    const result = await db.query(
      `SELECT indexname FROM pg_indexes
       WHERE schemaname = 'aegisqa' AND tablename = 'test_runs'
       AND indexname = 'idx_test_runs_run_id'`
    );

    expect(result.rowCount).toBe(1);
  });

  test('should have index on data_snapshots.snapshot_id', async () => {
    await allure.story('Indexes');
    await allure.severity('normal');

    const result = await db.query(
      `SELECT indexname FROM pg_indexes
       WHERE schemaname = 'aegisqa' AND tablename = 'data_snapshots'
       AND indexname = 'idx_snapshots_snapshot_id'`
    );

    expect(result.rowCount).toBe(1);
  });

  // ── NOT NULL Constraints ───────────────────────────────

  test('should enforce NOT NULL on test_runs required columns', async () => {
    await allure.story('Constraints');
    await allure.severity('normal');

    const result = await db.query(
      `SELECT column_name, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'aegisqa' AND table_name = 'test_runs'
       AND column_name IN ('run_id', 'test_name', 'status')`
    );

    for (const row of result.rows) {
      expect((row as any).is_nullable).toBe('NO');
    }
  });

  test('should enforce NOT NULL on data_snapshots required columns', async () => {
    await allure.story('Constraints');
    await allure.severity('normal');

    const result = await db.query(
      `SELECT column_name, is_nullable
       FROM information_schema.columns
       WHERE table_schema = 'aegisqa' AND table_name = 'data_snapshots'
       AND column_name IN ('snapshot_id', 'table_name', 'record_id', 'data')`
    );

    for (const row of result.rows) {
      expect((row as any).is_nullable).toBe('NO');
    }
  });
});
