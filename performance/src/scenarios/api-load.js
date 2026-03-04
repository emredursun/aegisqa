/**
 * AegisQA — API Load Test Scenario
 *
 * Simulates realistic user behavior against the ParaBank API:
 * 1. Login
 * 2. View accounts
 * 3. View account details
 * 4. View transactions
 * 5. Transfer funds
 * 6. Check balance
 *
 * ## Running
 * ```bash
 * # Smoke test (1 VU, 30s)
 * k6 run --config ./config/smoke.json ./src/scenarios/api-load.js
 *
 * # Load test (10-20 VUs, 9m)
 * k6 run --config ./config/load.json ./src/scenarios/api-load.js
 *
 * # Stress test (up to 100 VUs, 10m)
 * k6 run --config ./config/stress.json ./src/scenarios/api-load.js
 * ```
 *
 * @module api-load
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import {
  BASE_URL,
  TEST_USER,
  jsonHeaders,
  randomAmount,
  thinkTime,
  loginSuccessRate,
  accountLookupDuration,
  transferSuccessRate,
  apiErrors,
  transactionLookupDuration,
  scenarioDuration,
  isSuccess,
} from '../helpers/utils.js';

// ── Default options (overridden by --config) ────────────────
export const options = {
  thresholds: {
    http_req_duration: ['p(95)<3000'],
    http_req_failed: ['rate<0.05'],
    checks: ['rate>0.95'],
  },
};

// ── Main Test Function ──────────────────────────────────────
export default function () {
  const scenarioStart = Date.now();
  const params = jsonHeaders();

  // ── Step 1: Login ─────────────────────────────────────────
  let customerId;
  let accounts = [];

  group('01 — Login', () => {
    const loginUrl = `${BASE_URL}/bank/login/${TEST_USER.username}/${TEST_USER.password}`;
    const res = http.get(loginUrl, params);

    const loginOk = check(res, {
      'login: status is 200': (r) => r.status === 200,
      'login: has customer id': (r) => {
        try {
          const body = r.json();
          return body && (body.id || body.customerId);
        } catch {
          return false;
        }
      },
    });

    loginSuccessRate.add(loginOk);

    if (!loginOk) {
      apiErrors.add(1);
      return;
    }

    try {
      const body = res.json();
      customerId = body.id || body.customerId || TEST_USER.customerId;
    } catch {
      customerId = TEST_USER.customerId;
    }
  });

  sleep(thinkTime(0.5, 1));

  if (!customerId) return;

  // ── Step 2: Get Customer Accounts ─────────────────────────
  group('02 — Get Accounts', () => {
    const start = Date.now();
    const res = http.get(`${BASE_URL}/bank/customers/${customerId}/accounts`, params);

    accountLookupDuration.add(Date.now() - start);

    const ok = check(res, {
      'accounts: status is 200': (r) => r.status === 200,
      'accounts: returns array': (r) => {
        try {
          const body = r.json();
          return Array.isArray(body) || (body && Array.isArray(body.account));
        } catch {
          return false;
        }
      },
    });

    if (ok) {
      try {
        const body = res.json();
        accounts = Array.isArray(body) ? body : (body.account || []);
      } catch {
        accounts = [];
      }
    } else {
      apiErrors.add(1);
    }
  });

  sleep(thinkTime(1, 2));

  // ── Step 3: View Account Details ──────────────────────────
  if (accounts.length > 0) {
    group('03 — Account Details', () => {
      const account = accounts[0];
      const accountId = account.id || account.accountId || TEST_USER.accountId;

      const start = Date.now();
      const res = http.get(`${BASE_URL}/bank/accounts/${accountId}`, params);

      accountLookupDuration.add(Date.now() - start);

      check(res, {
        'account detail: status is 200': (r) => r.status === 200,
        'account detail: has balance': (r) => {
          try {
            const body = r.json();
            return body && body.balance !== undefined;
          } catch {
            return false;
          }
        },
      });
    });

    sleep(thinkTime(1, 2));
  }

  // ── Step 4: View Transactions ─────────────────────────────
  if (accounts.length > 0) {
    group('04 — Transactions', () => {
      const account = accounts[0];
      const accountId = account.id || account.accountId || TEST_USER.accountId;

      const start = Date.now();
      const res = http.get(`${BASE_URL}/bank/accounts/${accountId}/transactions`, params);

      transactionLookupDuration.add(Date.now() - start);

      check(res, {
        'transactions: status is 200': (r) => r.status === 200,
        'transactions: returns data': (r) => {
          try {
            return r.json() !== null;
          } catch {
            return false;
          }
        },
      });
    });

    sleep(thinkTime(1, 3));
  }

  // ── Step 5: Transfer Funds ────────────────────────────────
  if (accounts.length >= 2) {
    group('05 — Transfer', () => {
      const fromId = accounts[0].id || accounts[0].accountId;
      const toId = accounts[1].id || accounts[1].accountId;
      const amount = randomAmount(1, 100);

      const transferUrl = `${BASE_URL}/bank/transfer?fromAccountId=${fromId}&toAccountId=${toId}&amount=${amount}`;
      const res = http.post(transferUrl, null, params);

      const ok = check(res, {
        'transfer: status is 200': (r) => r.status === 200,
        'transfer: completed': (r) => {
          try {
            const body = r.json ? r.json() : r.body;
            return body !== null;
          } catch {
            return r.status === 200;
          }
        },
      });

      transferSuccessRate.add(ok);

      if (!ok) {
        apiErrors.add(1);
      }
    });

    sleep(thinkTime(1, 2));
  }

  // ── Step 6: Verify Balance ────────────────────────────────
  if (accounts.length > 0) {
    group('06 — Verify Balance', () => {
      const accountId = accounts[0].id || accounts[0].accountId || TEST_USER.accountId;

      const start = Date.now();
      const res = http.get(`${BASE_URL}/bank/accounts/${accountId}`, params);

      accountLookupDuration.add(Date.now() - start);

      check(res, {
        'verify: status is 200': (r) => r.status === 200,
      });
    });
  }

  // Record total scenario duration
  scenarioDuration.add(Date.now() - scenarioStart);

  sleep(thinkTime(1, 3));
}

// ── Summary Handler ─────────────────────────────────────────
export function handleSummary(data) {
  const summary = {
    timestamp: new Date().toISOString(),
    metrics: {
      http_req_duration_p95: data.metrics.http_req_duration?.values?.['p(95)'],
      http_req_duration_p99: data.metrics.http_req_duration?.values?.['p(99)'],
      http_req_duration_avg: data.metrics.http_req_duration?.values?.avg,
      http_req_failed_rate: data.metrics.http_req_failed?.values?.rate,
      http_reqs_total: data.metrics.http_reqs?.values?.count,
      http_reqs_rate: data.metrics.http_reqs?.values?.rate,
      vus_max: data.metrics.vus_max?.values?.value,
      checks_rate: data.metrics.checks?.values?.rate,
      login_success_rate: data.metrics.login_success_rate?.values?.rate,
      transfer_success_rate: data.metrics.transfer_success_rate?.values?.rate,
    },
    thresholds: {},
  };

  // Extract threshold pass/fail
  for (const [key, threshold] of Object.entries(data.metrics)) {
    if (threshold.thresholds) {
      for (const [name, result] of Object.entries(threshold.thresholds)) {
        summary.thresholds[`${key}:${name}`] = result.ok ? 'PASS' : 'FAIL';
      }
    }
  }

  return {
    'reports/performance-summary.json': JSON.stringify(summary, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

// k6 built-in text summary
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';
