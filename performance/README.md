# AegisQA — Performance Testing Module

## Overview
Performance testing suite built with [k6](https://k6.io/) for load, stress, spike, and soak testing of the ParaBank application.

## Prerequisites
- [k6](https://k6.io/docs/get-started/installation/) installed (`brew install k6` / `choco install k6`)
- ParaBank application running at `http://localhost:8080/parabank`

## Test Scenarios

### 1. Smoke Test (Quick Validation)
```bash
npm run test:smoke
```
- **1 VU**, 30 seconds
- Validates basic functionality under minimal load
- Threshold: p95 < 2000ms

### 2. Load Test (Normal Traffic)
```bash
npm run test:load
```
- **10-20 VUs**, ~9 minutes
- Simulates expected daily traffic
- Threshold: p95 < 3000ms, error rate < 5%

### 3. Stress Test (Breaking Point)
```bash
npm run test:stress
```
- **10-100 VUs**, ~10 minutes
- Finds the application's breaking point
- Threshold: p95 < 5000ms, error rate < 10%

### 4. Spike Test (Sudden Traffic Burst)
```bash
npm run test:spike
```
- **5-100 VUs** (sudden jumps), ~4 minutes
- Tests recovery after sudden traffic spikes
- Threshold: p95 < 8000ms, error rate < 15%

### 5. Soak Test (Endurance)
```bash
npm run test:soak
```
- **15 VUs**, ~34 minutes
- Detects memory leaks and resource exhaustion
- Threshold: p95 < 3000ms, error rate < 2%

### 6. Endpoint Benchmark
```bash
k6 run ./src/scenarios/api-endpoints.js
```
- **5 VUs**, 2 minutes
- Per-endpoint response time metrics

## Custom Metrics

| Metric | Type | Description |
|--------|------|-------------|
| `login_success_rate` | Rate | Percentage of successful logins |
| `account_lookup_duration` | Trend | Account API response time |
| `transfer_success_rate` | Rate | Percentage of successful transfers |
| `transaction_lookup_duration` | Trend | Transaction API response time |
| `scenario_duration` | Trend | End-to-end scenario duration |
| `api_errors` | Counter | Total API error count |

## Configuration

Override defaults via environment variables:

```bash
# Custom ParaBank URL
k6 run -e PARABANK_URL=http://staging:8080/parabank/services ./src/scenarios/api-load.js

# Custom test user
k6 run -e TEST_USERNAME=admin -e TEST_PASSWORD=admin123 ./src/scenarios/api-load.js
```

## Reports

Test results are saved to `reports/performance-summary.json` with:
- Response time percentiles (p95, p99, avg)
- Error rates
- Throughput (requests/second)
- Threshold pass/fail status

## Directory Structure
```
performance/
├── config/
│   ├── smoke.json          # 1 VU, 30s
│   ├── load.json           # 10-20 VUs, 9m
│   ├── stress.json         # 10-100 VUs, 10m
│   ├── spike.json          # 5-100 VUs, 4m
│   └── soak.json           # 15 VUs, 34m
├── src/
│   ├── helpers/
│   │   └── utils.js        # Shared utilities & custom metrics
│   └── scenarios/
│       ├── api-load.js      # Full user journey scenario
│       └── api-endpoints.js # Per-endpoint benchmark
├── reports/                 # Generated test reports
├── package.json
└── README.md
```
