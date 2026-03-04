/**
 * AegisQA — API Endpoint Performance Test
 *
 * Focused performance test for individual API endpoints.
 * Measures response time, throughput, and error rates per endpoint.
 *
 * ## Running
 * ```bash
 * k6 run ./src/scenarios/api-endpoints.js
 * ```
 *
 * @module api-endpoints
 */

import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Trend, Rate } from 'k6/metrics';
import { BASE_URL, TEST_USER, jsonHeaders } from '../helpers/utils.js';

// ── Per-endpoint metrics ────────────────────────────────────
const loginDuration = new Trend('endpoint_login_duration', true);
const accountsDuration = new Trend('endpoint_accounts_duration', true);
const accountDetailDuration = new Trend('endpoint_account_detail_duration', true);
const transactionsDuration = new Trend('endpoint_transactions_duration', true);
const customerDuration = new Trend('endpoint_customer_duration', true);
const transferDuration = new Trend('endpoint_transfer_duration', true);

const endpointErrorRate = new Rate('endpoint_error_rate');

// ── Test Configuration ──────────────────────────────────────
export const options = {
  scenarios: {
    endpoint_benchmark: {
      executor: 'constant-vus',
      vus: 5,
      duration: '2m',
    },
  },
  thresholds: {
    'endpoint_login_duration': ['p(95)<2000'],
    'endpoint_accounts_duration': ['p(95)<2000'],
    'endpoint_account_detail_duration': ['p(95)<1500'],
    'endpoint_transactions_duration': ['p(95)<2000'],
    'endpoint_customer_duration': ['p(95)<1500'],
    'endpoint_error_rate': ['rate<0.05'],
  },
};

// ── Main Test Function ──────────────────────────────────────
export default function () {
  const params = jsonHeaders();

  // Login
  group('Endpoint: Login', () => {
    const start = Date.now();
    const res = http.get(
      `${BASE_URL}/bank/login/${TEST_USER.username}/${TEST_USER.password}`,
      params
    );
    loginDuration.add(Date.now() - start);

    const ok = check(res, {
      'login: 200': (r) => r.status === 200,
    });
    endpointErrorRate.add(!ok);
  });

  sleep(0.5);

  // Get Customer Accounts
  group('Endpoint: Customer Accounts', () => {
    const start = Date.now();
    const res = http.get(
      `${BASE_URL}/bank/customers/${TEST_USER.customerId}/accounts`,
      params
    );
    accountsDuration.add(Date.now() - start);

    const ok = check(res, {
      'accounts: 200': (r) => r.status === 200,
    });
    endpointErrorRate.add(!ok);
  });

  sleep(0.5);

  // Get Account Detail
  group('Endpoint: Account Detail', () => {
    const start = Date.now();
    const res = http.get(
      `${BASE_URL}/bank/accounts/${TEST_USER.accountId}`,
      params
    );
    accountDetailDuration.add(Date.now() - start);

    const ok = check(res, {
      'account detail: 200': (r) => r.status === 200,
    });
    endpointErrorRate.add(!ok);
  });

  sleep(0.5);

  // Get Transactions
  group('Endpoint: Transactions', () => {
    const start = Date.now();
    const res = http.get(
      `${BASE_URL}/bank/accounts/${TEST_USER.accountId}/transactions`,
      params
    );
    transactionsDuration.add(Date.now() - start);

    const ok = check(res, {
      'transactions: 200': (r) => r.status === 200,
    });
    endpointErrorRate.add(!ok);
  });

  sleep(0.5);

  // Get Customer Detail
  group('Endpoint: Customer Detail', () => {
    const start = Date.now();
    const res = http.get(
      `${BASE_URL}/bank/customers/${TEST_USER.customerId}`,
      params
    );
    customerDuration.add(Date.now() - start);

    const ok = check(res, {
      'customer: 200': (r) => r.status === 200,
    });
    endpointErrorRate.add(!ok);
  });

  sleep(1);
}
