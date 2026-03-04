<p align="center">
  <h1 align="center">🛡️ AegisQA</h1>
  <p align="center">
    <strong>AI-Driven Full Stack Test Automation Platform</strong>
  </p>
  <p align="center">
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-architecture">Architecture</a> •
    <a href="#-modules">Modules</a> •
    <a href="#-running-tests">Running Tests</a> •
    <a href="#-ci-cd">CI/CD</a> •
    <a href="#-reports">Reports</a>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/Playwright-2.x-45ba4b?logo=playwright" alt="Playwright" />
    <img src="https://img.shields.io/badge/RestAssured-5.x-6DB33F?logo=java" alt="RestAssured" />
    <img src="https://img.shields.io/badge/k6-Performance-7D64FF?logo=k6" alt="k6" />
    <img src="https://img.shields.io/badge/Gemini_AI-Powered-4285F4?logo=google" alt="Gemini AI" />
    <img src="https://img.shields.io/badge/Allure-Reporting-FF6B35" alt="Allure" />
    <img src="https://img.shields.io/badge/Node.js-≥20-339933?logo=node.js" alt="Node.js" />
    <img src="https://img.shields.io/badge/Java-17+-ED8B00?logo=openjdk" alt="Java" />
  </p>
</p>

---

## 📋 Overview

AegisQA is a comprehensive, enterprise-grade test automation platform for the [ParaBank](https://parabank.parasoft.com/) demo application. It combines **UI testing**, **API testing**, **database validation**, **performance testing**, **security scanning**, **accessibility auditing**, **visual regression**, and **AI-powered test generation** into a single, cohesive framework.

### Key Features

| Feature | Technology | Description |
|---------|-----------|-------------|
| 🖥️ **UI Testing** | Playwright + TypeScript | Page Object Model, cross-browser, parallel execution |
| 🔌 **API Testing** | RestAssured + Java/TestNG | JSON schema validation, contract testing |
| 🗄️ **Database Testing** | PostgreSQL + pg client | Schema validation, CRUD operations, data integrity |
| ⚡ **Performance Testing** | k6 | Load, stress, spike, soak testing with custom metrics |
| 🔒 **Security Testing** | OWASP Top 10 | SQL injection, XSS, IDOR, header validation |
| ♿ **Accessibility Testing** | axe-core + Playwright | WCAG 2.1 AA compliance |
| 📸 **Visual Regression** | Playwright Screenshots | Pixel-level comparison with configurable thresholds |
| 🤖 **AI Engine** | Google Gemini API | Test case generation and test quality analysis |
| 📊 **Reporting** | Allure | Unified reports across all test types |

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version | Required |
|------|---------|----------|
| [Node.js](https://nodejs.org/) | ≥ 20.0.0 | ✅ |
| [Java JDK](https://adoptium.net/) | ≥ 17 | ✅ (API tests) |
| [Maven](https://maven.apache.org/) | ≥ 3.9 | ✅ (API tests) |
| [Docker](https://www.docker.com/) | Latest | ✅ (ParaBank + DB) |
| [k6](https://k6.io/) | Latest | ⬜ (Performance only) |

### Setup

**Windows:**
```bash
# Clone the repository
git clone https://github.com/emredursun/aegisqa.git
cd aegisqa

# Run automated setup
setup.bat
```

**macOS / Linux:**
```bash
git clone https://github.com/emredursun/aegisqa.git
cd aegisqa
chmod +x setup.sh && ./setup.sh
```

**Manual Setup:**
```bash
# 1. Copy environment config
cp .env.example .env
# Edit .env with your settings (especially DB_PASSWORD)

# 2. Start Docker services
docker-compose up -d

# 3. Install Node.js dependencies
npm install

# 4. Install Playwright browsers
npx playwright install --with-deps chromium firefox webkit

# 5. Install API test dependencies
cd api-automation && mvn clean install -DskipTests && cd ..

# 6. Verify setup
npm run verify
```

---

## 🏗️ Architecture

```
aegisqa/
├── ui-automation/              # Playwright UI tests (TypeScript)
│   ├── src/
│   │   ├── fixtures/           # Test fixtures (page objects + test data)
│   │   ├── pages/              # Page Object Models
│   │   ├── tests/              # Test specifications
│   │   └── utils/              # Accessibility helpers
│   └── playwright.config.ts    # Playwright configuration
│
├── api-automation/             # RestAssured API tests (Java)
│   ├── src/
│   │   ├── main/java/com/aegisqa/
│   │   │   ├── base/           # BaseApiTest
│   │   │   ├── clients/        # API client wrappers
│   │   │   └── config/         # Configuration management
│   │   └── test/java/com/aegisqa/
│   │       ├── tests/          # Test classes
│   │       └── utils/          # Schema validator
│   ├── testng.xml              # TestNG suite configuration
│   └── pom.xml                 # Maven dependencies
│
├── db-automation/              # Database tests (TypeScript + pg)
│   ├── src/
│   │   ├── client/             # PostgreSQL client wrapper
│   │   └── tests/              # Schema, CRUD, integrity tests
│   └── playwright.config.ts    # Test runner configuration
│
├── performance/                # k6 load tests
│   ├── config/                 # Test profiles (smoke, load, stress, spike, soak)
│   └── src/
│       ├── helpers/            # Custom metrics & utilities
│       └── scenarios/          # Test scenarios
│
├── ai-engine/                  # Gemini AI test generation
│   └── src/
│       ├── gemini-client.ts    # API client with retry logic
│       ├── test-case-generator.ts  # Test case generation
│       ├── test-analyzer.ts    # Test quality analysis
│       ├── prompts.ts          # Structured prompt templates
│       └── cli.ts              # CLI interface
│
├── shared/                     # Shared utilities & config
│   └── src/
│       ├── config/             # Environment configuration
│       ├── constants/          # Timeouts, selectors
│       ├── fixtures/           # Test data factory
│       ├── types/              # TypeScript type definitions
│       └── utils/              # Retry, cleanup utilities
│
├── scripts/                    # Automation scripts
│   ├── verify-setup.js         # Setup verification
│   ├── health-check.js         # Service health checks
│   └── clean.js                # Build artifact cleanup
│
├── .github/
│   ├── workflows/              # CI/CD pipelines
│   │   ├── ui-tests.yml        # UI test workflow
│   │   ├── api-tests.yml       # API test workflow
│   │   └── full-suite.yml      # Full test suite
│   ├── CODEOWNERS              # Code ownership rules
│   └── pull_request_template.md
│
├── docker-compose.yml          # ParaBank + PostgreSQL + Allure
├── .env.example                # Environment variable template
└── package.json                # Root workspace configuration
```

### Technology Stack

```
┌─────────────────────────────────────────────────────┐
│                   AegisQA Platform                   │
├──────────┬──────────┬──────────┬──────────┬─────────┤
│    UI    │   API    │    DB    │   Perf   │   AI    │
│Playwright│RestAssurd│   pg    │    k6    │ Gemini  │
│TypeScript│  Java    │TypeScript│JavaScript│TypeScript│
├──────────┴──────────┴──────────┴──────────┴─────────┤
│              Shared Layer (TypeScript)                │
│         Config │ Types │ Constants │ Utils            │
├─────────────────────────────────────────────────────┤
│              Infrastructure                          │
│      Docker │ GitHub Actions │ Allure Reports        │
└─────────────────────────────────────────────────────┘
```

---

## 📦 Modules

### 🖥️ UI Automation (`ui-automation/`)

**Page Objects:**

| Page | File | Description |
|------|------|-------------|
| Login | `LoginPage.ts` | Authentication flows |
| Accounts | `AccountsPage.ts` | Account overview & details |
| Transfer | `TransferFundsPage.ts` | Fund transfers |
| Bill Pay | `BillPayPage.ts` | Bill payments |
| Open Account | `OpenNewAccountPage.ts` | New account creation |
| Request Loan | `RequestLoanPage.ts` | Loan applications |
| Register | `RegisterPage.ts` | User registration |
| Find Transaction | `FindTransactionPage.ts` | Transaction search |

**Test Suites:**

| Suite | File | Tests | Description |
|-------|------|-------|-------------|
| Login | `login.spec.ts` | ~5 | Authentication validation |
| Accounts | `accounts.spec.ts` | ~5 | Account operations |
| Transfer | `transfer.spec.ts` | ~5 | Fund transfer flows |
| Bill Pay | `bill-pay.spec.ts` | ~5 | Bill payment flows |
| Registration | `registration.spec.ts` | ~5 | User registration |
| Open Account | `open-account.spec.ts` | ~5 | Account creation |
| Request Loan | `request-loan.spec.ts` | ~5 | Loan application |
| Security | `security.spec.ts` | ~25 | XSS, CSRF, headers |
| Visual | `*.visual.spec.ts` | ~18 | Screenshot comparison |
| Accessibility | `*.a11y.spec.ts` | ~20 | WCAG 2.1 AA |

### 🔌 API Automation (`api-automation/`)

| Test Class | Tests | Description |
|-----------|-------|-------------|
| `AuthenticationApiTest` | ~5 | Login/logout API validation |
| `AccountApiTest` | ~8 | Account CRUD + schema validation |
| `TransferApiTest` | ~6 | Transfer API validation |
| `CustomerApiTest` | ~6 | Customer data API |
| `BillPayApiTest` | ~5 | Bill payment API |
| `LoanApiTest` | ~6 | Loan application API |
| `SecurityApiTest` | ~22 | OWASP Top 10 validation |
| `SchemaSyncValidationTest` | ~5 | JSON schema drift detection |

### 🗄️ Database Automation (`db-automation/`)

| Test Suite | Tests | Description |
|-----------|-------|-------------|
| Schema Validation | ~10 | Table structure, columns, constraints |
| CRUD Operations | ~10 | Insert, read, update, delete |
| Data Integrity | ~14 | Foreign keys, referential integrity |

### ⚡ Performance Testing (`performance/`)

| Profile | VUs | Duration | Use Case |
|---------|-----|----------|----------|
| Smoke | 1 | 30s | Quick sanity check |
| Load | 10→20 | 9min | Normal load simulation |
| Stress | 10→100 | 10min | Breaking point detection |
| Spike | 5→100 | 4min | Sudden traffic spike |
| Soak | 15 | 34min | Memory leak detection |

### 🤖 AI Engine (`ai-engine/`)

| Feature | Command | Description |
|---------|---------|-------------|
| Generate Tests | `npm run ai:generate` | AI-powered test case generation |
| Analyze Tests | `npm run ai:analyze` | Test quality & coverage analysis |

---

## 🧪 Running Tests

### All-in-One Commands

```bash
# Run all UI tests (all browsers)
npm run test:ui

# Run all API tests
cd api-automation && mvn test

# Run all DB tests
npm run test:db

# Run everything
npm run test:ui && cd api-automation && mvn test && cd .. && npm run test:db
```

### UI Tests

```bash
# Specific browser
npm run test:ui:chrome

# Headed mode (watch tests run)
npm run test:ui:headed

# Specific test file
npx playwright test login.spec.ts --project=chromium

# Security tests
npm run test:ui:security

# Visual regression
npm run test:visual                # Run comparisons
npm run test:visual:update         # Update baselines

# Accessibility
npm run test:a11y
```

### API Tests

```bash
cd api-automation

# All tests
mvn test

# Specific test class
mvn test -Dtest=AccountApiTest

# Specific test group
mvn test -Dgroups=security

# With Allure report
mvn test && mvn allure:serve
```

### Database Tests

```bash
# All DB tests
npm run test:db

# Specific suite
npm run test:db:schema
npm run test:db:crud
npm run test:db:integrity
```

### Performance Tests

```bash
# Smoke test (quick check)
npm run test:perf:smoke

# Load test (normal traffic)
npm run test:perf:load

# Stress test (find limits)
npm run test:perf:stress
```

### AI Engine

```bash
# Generate test cases for a feature
npm run ai:generate -- --feature "login" --type "ui"

# Analyze existing test quality
npm run ai:analyze -- --file "ui-automation/src/tests/login.spec.ts"
```

---

## 🔄 CI/CD

### GitHub Actions Workflows

| Workflow | Trigger | What it does |
|----------|---------|-------------|
| `ui-tests.yml` | Push to `main`, PRs | Runs UI tests on Chromium |
| `api-tests.yml` | Push to `main`, PRs | Runs API tests with Maven |
| `full-suite.yml` | Nightly, manual | Runs all test types |

### Running in CI

All workflows:
1. ✅ Validate required secrets (`PARABANK_URL`, `DB_PASSWORD`)
2. ✅ Start Docker services with health checks
3. ✅ Run tests with retry on failure
4. ✅ Upload Allure reports as artifacts
5. ✅ Concurrency control (cancel previous runs)

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `PARABANK_URL` | ParaBank base URL |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_USER` | PostgreSQL username |
| `DB_NAME` | PostgreSQL database name |
| `GEMINI_API_KEY` | Google Gemini API key (AI engine only) |

---

## 📊 Reports

### Allure Reports

```bash
# Serve Allure report locally
npm run report

# Or use Docker Allure service
docker-compose --profile reporting up -d
# Open http://localhost:5050
```

### Playwright HTML Report

```bash
npx playwright show-report ui-automation/test-results/html-report
```

### k6 Performance Report

k6 outputs results to stdout with custom metrics:
- `http_req_duration` — Response time percentiles
- `http_req_failed` — Error rate
- `iteration_duration` — Full scenario duration

---

## 🛠️ Development

### Project Scripts

```bash
npm run setup          # Check prerequisites
npm run verify         # Verify full setup
npm run docker:up      # Start Docker services
npm run docker:down    # Stop Docker services
npm run docker:health  # Check service health
npm run clean          # Clean build artifacts
npm run report         # Serve Allure report
```

### Adding a New UI Test

1. Create a Page Object in `ui-automation/src/pages/`
2. Export it from `ui-automation/src/pages/index.ts`
3. Add fixture in `ui-automation/src/fixtures/test-fixtures.ts`
4. Create test in `ui-automation/src/tests/`

### Adding a New API Test

1. Add API methods to `ParaBankApiClient.java` if needed
2. Create test class extending `BaseApiTest`
3. Register in `testng.xml`
4. Add JSON schema in `src/test/resources/schemas/` if needed

### Path Aliases

| Alias | Resolves to | Used in |
|-------|------------|---------|
| `@shared/*` | `shared/src/*` | All TS modules |
| `@pages/*` | `ui-automation/src/pages/*` | UI tests |
| `@fixtures/*` | `ui-automation/src/fixtures/*` | UI tests |

---

## 📁 Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PARABANK_URL` | `http://localhost:8080` | ParaBank application URL |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5433` | PostgreSQL port |
| `DB_PASSWORD` | *(required)* | PostgreSQL password |
| `GEMINI_API_KEY` | *(optional)* | Google Gemini API key |
| `AEGISQA_TIMEOUT_MULTIPLIER` | `1` | Scale all timeouts (e.g., `2` for CI) |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Follow the [PR template](.github/pull_request_template.md)
4. Ensure all tests pass
5. Submit a Pull Request

See [CODEOWNERS](.github/CODEOWNERS) for module ownership.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👤 Author

**Emre Dursun** — [info.emredursun@gmail.com](mailto:info.emredursun@gmail.com)

- GitHub: [@emredursun](https://github.com/emredursun)
