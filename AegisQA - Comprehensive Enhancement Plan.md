# 🎯 AegisQA - Comprehensive Enhancement Plan

## Executive Summary

**AegisQA** is a well-structured, portfolio-grade test automation platform demonstrating solid engineering practices. The project shows strong fundamentals with clean architecture, modern tech stack, and good separation of concerns. However, there are several opportunities to enhance robustness, scalability, and maintainability.

**Current State:** ⭐⭐⭐⭐ (4/5) - Strong foundation with room for optimization

**Project Location:** `D:/ProfesionalDevelopment/AntigravityProjects/aegisqa`

---

## 📊 Project Overview Analysis

### Project Type
**AI-Driven Full Stack Test Automation Platform** - A monorepo-based portfolio project showcasing senior/architect-level automation expertise.

### Technology Stack

| Layer              | Technology                      | Version   |
| ------------------ | ------------------------------- | --------- |
| **UI Automation**  | Playwright + TypeScript         | 1.41.0    |
| **API Automation** | REST Assured + Java             | 5.4.0     |
| **Test Framework** | TestNG                          | 7.9.0     |
| **Database**       | PostgreSQL                      | 16 Alpine |
| **AI Engine**      | Google Gemini API               | 2.5-flash |
| **Reporting**      | Allure                          | 2.25.0    |
| **Build Tools**    | Maven, npm workspaces           | -         |
| **Assertions**     | AssertJ (Java), Playwright (TS) | -         |
| **Logging**        | SLF4J                           | 2.0.11    |

### Project Structure

```
aegisqa/
├── ui-automation/       # Playwright + TypeScript tests
│   ├── src/pages/      # Page Object Model implementations
│   ├── src/tests/      # Test specifications (*.spec.ts)
│   ├── src/fixtures/   # Dependency injection fixtures
│   └── playwright.config.ts
├── api-automation/      # REST Assured + Java tests
│   ├── src/main/java/com/aegisqa/clients/  # API clients
│   ├── src/main/java/com/aegisqa/config/   # Configuration
│   ├── src/test/java/com/aegisqa/tests/    # TestNG tests
│   ├── src/test/java/com/aegisqa/base/     # Base classes
│   └── pom.xml
├── db-automation/       # Database utilities
│   └── init/01-init.sql
├── ai-engine/           # AI test generation (declared but not implemented)
├── shared/              # Cross-module utilities
│   ├── src/config/     # Centralized configuration
│   ├── src/constants/  # Shared constants
│   └── src/types/      # TypeScript interfaces
├── docs/                # Documentation
│   └── LOCAL_DEVELOPMENT.md
├── .agent/              # Claude Code configuration
├── docker-compose.yml   # Local services orchestration
├── package.json         # Root workspace configuration
└── README.md
```

### Key Features

1. **Monorepo Architecture** - npm workspaces for modular organization
2. **Page Object Model** - Clean UI test abstraction
3. **Dependency Injection** - Playwright fixtures pattern
4. **Centralized Configuration** - Type-safe environment management
5. **Multi-browser Testing** - Chromium, Firefox, WebKit, Mobile
6. **Comprehensive Reporting** - Allure integration across all layers
7. **Docker Compose** - Local ParaBank + PostgreSQL services

---

## ✅ Current Strengths

### Architecture & Design
- ✅ **Monorepo structure** with npm workspaces for clean separation
- ✅ **Page Object Model** implementation following best practices
- ✅ **Dependency injection** pattern using Playwright fixtures
- ✅ **Centralized configuration** with TypeScript type safety
- ✅ **Base classes** for shared functionality (BasePage, BaseApiTest)
- ✅ **Singleton pattern** for API client management
- ✅ **Abstract methods** enforcing contract in BasePage

### Code Quality
- ✅ **TypeScript strict mode** enabled for type safety
- ✅ **Comprehensive Allure reporting** integration across all layers
- ✅ **Consistent naming conventions** (camelCase, PascalCase, UPPER_SNAKE_CASE)
- ✅ **Environment-based configuration** with .env pattern
- ✅ **Clean test structure** with BDD-style descriptions
- ✅ **Fluent assertions** (AssertJ for Java, Playwright expect for TS)
- ✅ **Proper error handling** with try/catch in API clients
- ✅ **Protected helper methods** in BasePage for reusability

### Documentation
- ✅ **Well-written README** with clear overview and quick start
- ✅ **LOCAL_DEVELOPMENT.md** with practical commands and VS Code extensions
- ✅ **Inline code comments** explaining "why" not "what"
- ✅ **.agent folder** with Claude Code workflows and rules
- ✅ **JSDoc comments** for TypeScript interfaces
- ✅ **JavaDoc comments** for API test classes

### Tooling & DevEx
- ✅ **Docker Compose** for local services (ParaBank + PostgreSQL)
- ✅ **Multi-browser testing** configured (Desktop + Mobile viewports)
- ✅ **Parallel execution** enabled (4 threads for API, full parallel for UI)
- ✅ **Modern dependency versions** (up-to-date as of late 2024)
- ✅ **Test retry logic** on CI (2 retries configured)
- ✅ **Screenshot/video capture** on failure
- ✅ **Network tracing** for debugging

### Configuration Management
- ✅ **Type-safe configuration** with interfaces
- ✅ **Environment variable validation** with helpful error messages
- ✅ **Default values** for non-critical settings
- ✅ **Separate concerns** (ParaBank, DB, AI, Test configs)
- ✅ **.env.example** provided for easy setup

---

## 🎯 Areas for Improvement

### Critical Priority 🔴

#### 1. **Missing CI/CD Pipeline**
- **Issue:** README mentions "GitHub Actions" but `.github/workflows/` directory doesn't exist
- **Impact:** No automated testing on commits/PRs, manual testing burden
- **Risk:** Regression risks, no quality gates, wasted manual effort
- **Recommendation:** Create CI workflows for UI and API tests

**Evidence:**
```bash
# Glob search result
No files found in **/.github/workflows/*.yml
```

#### 2. **No Test Data Management Strategy**
- **Issue:** Hardcoded test user credentials in fixtures (`TEST_USER.username`)
- **Impact:** Tests depend on specific ParaBank state, difficult to scale
- **Risk:** Tests may fail if data changes, non-isolated tests
- **Recommendation:** Implement test data factories and seeding scripts

**Evidence:**
```typescript
// ui-automation/src/tests/login.spec.ts:30
await loginPage.login(TEST_USER.username, TEST_USER.password);
```

#### 3. **Limited Error Handling in Tests**
- **Issue:** No retry logic for transient failures, limited error context
- **Impact:** Flaky test failures, poor debugging experience
- **Risk:** False negatives in CI, wasted debugging time
- **Recommendation:** Add custom retry logic and enhanced error logging

**Evidence:**
```typescript
// ui-automation/src/pages/BasePage.ts:67-69
protected async safeClick(locator: Locator, options?: { timeout?: number }): Promise<void> {
  await locator.click({ timeout: options?.timeout ?? 5000 });
}
// No retry on failure, no error context
```

#### 4. **No API Response Schema Validation**
- **Issue:** While `json-schema-validator` dependency exists in pom.xml, no actual schemas defined
- **Impact:** API contract changes may go unnoticed
- **Risk:** Integration issues in production, breaking changes undetected
- **Recommendation:** Define JSON/XML schemas and validate all responses

**Evidence:**
```xml
<!-- api-automation/pom.xml:46-49 -->
<dependency>
    <groupId>io.rest-assured</groupId>
    <artifactId>json-schema-validator</artifactId>
    <version>${rest-assured.version}</version>
</dependency>
<!-- Dependency exists but no schemas found in src/test/resources/schemas/ -->
```

#### 5. **Missing Test Reports in .gitignore**
- **Issue:** No clear evidence that test artifacts are properly ignored
- **Impact:** May accidentally commit large binary artifacts
- **Risk:** Repository bloat, merge conflicts
- **Recommendation:** Ensure comprehensive .gitignore for all test outputs

**Evidence:**
```bash
# Existing directories that should be ignored
./test-results/
./playwright-report/
./allure-results/
./target/ (in api-automation)
```

---

### High Priority 🟡

#### 6. **Incomplete AI Engine Module**
- **Issue:** `ai-engine` workspace declared in root package.json but no implementation found
- **Impact:** Major feature advertised in README but not functional
- **Risk:** Portfolio credibility, misleading stakeholders, technical debt
- **Recommendation:** Implement AI test generation or remove from documentation

**Evidence:**
```json
// package.json:6-11
"workspaces": [
  "ui-automation",
  "db-automation",
  "ai-engine",  // ← Declared here
  "shared"
],
// But no ai-engine/ directory found in project structure
```

#### 7. **No Database Test Implementation**
- **Issue:** `db-automation` has only initialization script (01-init.sql), no actual tests
- **Impact:** Database layer not validated, data integrity not tested
- **Risk:** Data corruption undetected, schema issues missed
- **Recommendation:** Implement database integration tests

**Evidence:**
```
db-automation/
└── init/01-init.sql  # Only file in module
No src/ or tests/ directory found
```

#### 8. **Limited Test Coverage**
- **Issue:** Only login and basic account tests implemented
- **Impact:** Many ParaBank features untested (bills, admin, contact)
- **Risk:** Incomplete portfolio demonstration
- **Recommendation:** Expand test coverage to all major features

**Evidence:**
```typescript
// ui-automation/src/tests/ contains only:
- login.spec.ts (6 tests)
- accounts.spec.ts (assumed, not read but mentioned in docs)
// Missing: transfers, bill pay, account opening, contact us, etc.
```

#### 9. **No Performance/Load Testing**
- **Issue:** No performance baselines or load test scenarios
- **Impact:** Can't demonstrate scalability concerns or SLA validation
- **Risk:** Missing common enterprise testing layer
- **Recommendation:** Add k6 or Artillery for API load testing

**Evidence:**
```
No performance testing dependencies found in package.json or pom.xml
No load testing scripts in any module
```

#### 10. **Missing Security Testing**
- **Issue:** No security-focused tests (XSS, SQL injection, auth bypass attempts)
- **Impact:** Security vulnerabilities not validated
- **Risk:** Incomplete enterprise testing approach, security gaps
- **Recommendation:** Add OWASP ZAP integration or security test suite

**Evidence:**
```
No security testing dependencies found
No security-focused test files
No authentication/authorization edge case tests
```

---

### Medium Priority 🟢

#### 11. **No Custom Playwright Fixtures Documentation**
- **Issue:** `test-fixtures.ts` has no JSDoc explaining fixture usage pattern
- **Impact:** Other developers may not understand dependency injection
- **Risk:** Maintainability concerns, knowledge silos
- **Recommendation:** Add comprehensive JSDoc to fixture file

**Evidence:**
```typescript
// ui-automation/src/fixtures/test-fixtures.ts (file exists but content not shown)
// No documentation explaining how to extend or use fixtures
```

#### 12. **Inconsistent Timeout Configuration**
- **Issue:** Mix of environment-based and hardcoded timeouts
- **Impact:** Difficult to tune for different environments
- **Risk:** Flaky tests in slower environments
- **Recommendation:** Centralize all timeouts in configuration

**Evidence:**
```typescript
// playwright.config.ts:44
timeout: parseInt(process.env.TEST_TIMEOUT || '30000', 10),

// BasePage.ts:53, 60, 68
protected async waitForVisible(locator: Locator, timeout = 10000)
protected async waitForHidden(locator: Locator, timeout = 10000)
protected async safeClick(locator: Locator, options?: { timeout?: number }): Promise<void> {
  await locator.click({ timeout: options?.timeout ?? 5000 });
}
// Hardcoded 10000 and 5000 values
```

#### 13. **No Visual Regression Testing**
- **Issue:** Playwright supports visual testing but not configured
- **Impact:** UI changes not automatically detected
- **Risk:** Visual bugs slip through
- **Recommendation:** Add visual comparison tests with baseline images

**Evidence:**
```typescript
// playwright.config.ts has no visual comparison configuration
// No screenshots/ or visual-baseline/ directory found
```

#### 14. **Limited Accessibility Testing**
- **Issue:** No a11y tests using axe-core or similar
- **Impact:** Accessibility issues undetected, WCAG compliance unknown
- **Risk:** Incomplete quality coverage, legal compliance issues
- **Recommendation:** Add @axe-core/playwright integration

**Evidence:**
```json
// ui-automation/package.json has no a11y testing dependencies
// No accessibility tests found
```

#### 15. **No Test Data Cleanup**
- **Issue:** No teardown/cleanup hooks in tests
- **Impact:** Test data accumulation in database
- **Risk:** Non-isolated tests, flakiness over time
- **Recommendation:** Implement afterEach hooks for cleanup

**Evidence:**
```typescript
// login.spec.ts:12-14
test.beforeEach(async ({ loginPage }) => {
  await loginPage.goto();
});
// No afterEach for cleanup
```

---

### Low Priority 🔵

#### 16. **No Pre-commit Hooks**
- **Issue:** No husky/lint-staged for code quality gates
- **Impact:** Bad code may reach repository
- **Risk:** Inconsistent code quality, style violations
- **Recommendation:** Add husky with lint-staged

**Evidence:**
```json
// package.json has no husky or lint-staged dependencies
// No .husky/ directory found
```

#### 17. **Maven Wrapper Missing**
- **Issue:** No `mvnw` wrapper for consistent Maven version
- **Impact:** Version inconsistencies across environments
- **Risk:** "Works on my machine" issues
- **Recommendation:** Add Maven wrapper

**Evidence:**
```bash
# api-automation/ directory has no mvnw or mvnw.cmd files
```

#### 18. **No Dependency Version Scanning**
- **Issue:** No Dependabot or Renovate configured
- **Impact:** Security vulnerabilities in dependencies may persist
- **Risk:** Security and compatibility issues
- **Recommendation:** Enable Dependabot in GitHub

**Evidence:**
```
No .github/dependabot.yml found
No renovate.json found
```

#### 19. **No Code Coverage Reporting**
- **Issue:** No Istanbul/JaCoCo coverage reports configured
- **Impact:** Can't measure test coverage percentage
- **Risk:** Unknown test coverage gaps
- **Recommendation:** Add coverage reporting with thresholds

**Evidence:**
```xml
<!-- pom.xml has no JaCoCo plugin -->
<!-- package.json has no nyc or istanbul -->
```

#### 20. **No Environment-Specific Configs**
- **Issue:** Single .env for all environments (dev/staging/prod)
- **Impact:** Manual environment switching, error-prone
- **Risk:** Configuration mistakes, accidental prod runs
- **Recommendation:** Create .env.development, .env.staging, .env.production

**Evidence:**
```
Only .env and .env.example found
No environment-specific config files
```

---

## 📋 Comprehensive Enhancement Roadmap

### Phase 1: Foundation & Stability (Week 1-2)

#### Sprint 1.1: CI/CD Pipeline Setup
**Goal:** Establish automated testing on every commit

**Tasks:**
- [ ] Create `.github/workflows/ui-tests.yml` for Playwright tests
  - Configure matrix strategy for multiple browsers
  - Add test result artifacts upload
  - Configure retry logic (3 attempts)
- [ ] Create `.github/workflows/api-tests.yml` for Maven tests
  - Configure Java 17 setup
  - Add test result artifacts
  - Configure parallel execution
- [ ] Add Allure report publishing to GitHub Pages
  - Configure allure-history persistence
  - Add report URL in PR comments
- [ ] Configure branch protection rules
  - Require CI pass before merge
  - Require up-to-date branches
  - Add CODEOWNERS file
- [ ] Add status badges to README

**Expected Outcome:** Automated testing on every commit with visible results

**Files to Create:**
- `.github/workflows/ui-tests.yml`
- `.github/workflows/api-tests.yml`
- `.github/workflows/publish-report.yml`
- `.github/CODEOWNERS`

---

#### Sprint 1.2: Test Data Management
**Goal:** Eliminate hardcoded test data dependencies

**Tasks:**
- [ ] Create `shared/src/fixtures/user-factory.ts`
  - Implement `createTestUser()` with unique identifiers
  - Implement `createTestAccount()` for accounts
  - Add faker.js for realistic data generation
- [ ] Create `db-automation/src/seed/seed-data.sql`
  - Implement test user seeding
  - Add account seeding with balances
  - Create stored procedure for data reset
- [ ] Create `shared/src/utils/data-cleanup.ts`
  - Implement database cleanup utilities
  - Add API-based cleanup methods
  - Create snapshot/restore functionality
- [ ] Update test fixtures to use factories
  - Modify `ui-automation/src/fixtures/test-fixtures.ts`
  - Update all test files to use factory methods
- [ ] Create `docs/TEST_DATA.md` documenting strategy

**Expected Outcome:** Tests are isolated and can run in parallel without conflicts

**Files to Create:**
- `shared/src/fixtures/user-factory.ts`
- `shared/src/fixtures/account-factory.ts`
- `db-automation/src/seed/seed-data.sql`
- `shared/src/utils/data-cleanup.ts`
- `docs/TEST_DATA.md`

---

#### Sprint 1.3: Error Handling & Reliability
**Goal:** Reduce flaky tests and improve debugging

**Tasks:**
- [ ] Enhance `BasePage.ts` with retry logic
  - Add `retryClick()` method with exponential backoff
  - Add `waitForStableElement()` for dynamic content
  - Implement `takeScreenshotOnError()` helper
- [ ] Add network request logging
  - Create `shared/src/utils/logger.ts`
  - Implement request/response interceptor
  - Add Allure attachment for failed requests
- [ ] Create custom error messages
  - Implement `TestError` class with context
  - Add breadcrumb logging for test steps
  - Create error recovery suggestions
- [ ] Configure test retry strategy
  - Update `playwright.config.ts` with retry logic
  - Add retry annotations to TestNG
  - Document retry strategy in README
- [ ] Add performance monitoring
  - Log test execution times
  - Add slow test warnings (>30s)
  - Create performance trend reports

**Expected Outcome:** 90%+ test reliability, easy debugging

**Files to Modify:**
- `ui-automation/src/pages/BasePage.ts`
- `api-automation/src/test/java/com/aegisqa/base/BaseApiTest.java`
- `shared/src/utils/logger.ts` (new)
- `playwright.config.ts`

---

### Phase 2: Feature Completion (Week 3-4)

#### Sprint 2.1: AI Engine Implementation
**Goal:** Deliver functional AI test generation

**Tasks:**
- [ ] Create `ai-engine/` module structure
  - `src/generator/test-generator.ts`
  - `src/prompts/` for prompt templates
  - `src/validators/` for generated test validation
- [ ] Implement Gemini API integration
  - Create `GeminiClient` class
  - Implement prompt engineering for test generation
  - Add response parsing and validation
- [ ] Create test generation templates
  - UI test template (Playwright)
  - API test template (REST Assured)
  - Database test template
- [ ] Implement CLI command
  - Add `npm run ai:generate -- --feature=login` command
  - Support multiple test types
  - Add dry-run mode
- [ ] Create validation logic
  - Syntax validation for generated tests
  - Ensure tests compile
  - Run generated tests to verify functionality
- [ ] Document AI capabilities
  - Add examples to README
  - Create `docs/AI_GENERATION.md`
  - Add usage examples

**Expected Outcome:** Functional AI test generation from natural language

**Files to Create:**
- `ai-engine/src/generator/test-generator.ts`
- `ai-engine/src/clients/gemini-client.ts`
- `ai-engine/src/prompts/ui-test-prompt.ts`
- `ai-engine/src/prompts/api-test-prompt.ts`
- `ai-engine/src/validators/test-validator.ts`
- `docs/AI_GENERATION.md`

---

#### Sprint 2.2: Database Testing Layer
**Goal:** Validate database integrity and performance

**Tasks:**
- [ ] Create `db-automation/src/tests/` directory structure
  - `connection-tests.ts` for connection pooling
  - `integrity-tests.ts` for constraints
  - `performance-tests.ts` for query optimization
- [ ] Implement database test utilities
  - Create `DBTestClient` class
  - Add connection management
  - Implement query execution helpers
- [ ] Write connection pooling tests
  - Test max connections
  - Test connection timeout
  - Test connection recovery
- [ ] Add data integrity validation
  - Test foreign key constraints
  - Test unique constraints
  - Test NOT NULL constraints
  - Validate referential integrity
- [ ] Create transaction tests
  - Test ACID properties
  - Test rollback scenarios
  - Test concurrent transactions
- [ ] Add stored procedure tests (if applicable)
- [ ] Integrate with Allure reporting

**Expected Outcome:** Comprehensive database testing coverage

**Files to Create:**
- `db-automation/src/clients/db-test-client.ts`
- `db-automation/src/tests/connection-tests.ts`
- `db-automation/src/tests/integrity-tests.ts`
- `db-automation/src/tests/transaction-tests.ts`
- `db-automation/src/tests/performance-tests.ts`

---

#### Sprint 2.3: API Contract Testing
**Goal:** Ensure API contracts are validated

**Tasks:**
- [ ] Define JSON/XML schemas
  - Create `api-automation/src/test/resources/schemas/` directory
  - Define schema for customer response
  - Define schema for account response
  - Define schema for transaction response
- [ ] Implement schema validation in tests
  - Update `AuthenticationApiTest.java` with schema validation
  - Update `AccountApiTest.java` with schema validation
  - Update `TransferApiTest.java` with schema validation
- [ ] Add contract testing framework
  - Consider Pact or Spring Cloud Contract
  - Create provider/consumer contract tests
  - Add contract versioning
- [ ] Create API versioning tests
  - Test backward compatibility
  - Test deprecation warnings
  - Document breaking changes
- [ ] Generate OpenAPI specification
  - Document all endpoints
  - Add request/response examples
  - Host docs on GitHub Pages
- [ ] Add API health check tests

**Expected Outcome:** API contracts are validated, breaking changes detected

**Files to Create:**
- `api-automation/src/test/resources/schemas/customer-schema.json`
- `api-automation/src/test/resources/schemas/account-schema.json`
- `api-automation/src/test/resources/schemas/transaction-schema.json`
- `docs/api-specification.yaml` (OpenAPI)

---

### Phase 3: Advanced Testing (Week 5-6)

#### Sprint 3.1: Performance Testing
**Goal:** Establish performance baselines and SLAs

**Tasks:**
- [ ] Add performance testing tool
  - Install k6 or Artillery
  - Create `performance-tests/` directory
  - Configure load test scenarios
- [ ] Create API load tests
  - Login endpoint load test (100 users/sec)
  - Account retrieval load test
  - Transfer endpoint load test
  - Concurrent user scenarios
- [ ] Implement performance baselines
  - Establish response time thresholds
  - Create performance budget
  - Add SLA validation
- [ ] Add resource monitoring
  - Monitor CPU/memory usage
  - Track database connection pool
  - Monitor network bandwidth
- [ ] Create performance dashboards
  - Integrate with Grafana or similar
  - Add trend analysis
  - Create alerting for regressions
- [ ] Document performance requirements
  - Add to `docs/PERFORMANCE.md`
  - Define acceptable thresholds
  - Document optimization strategies

**Expected Outcome:** Performance testing integrated, baselines established

**Files to Create:**
- `performance-tests/load/api-load-test.js` (k6 or Artillery)
- `performance-tests/stress/stress-test.js`
- `performance-tests/spike/spike-test.js`
- `docs/PERFORMANCE.md`

---

#### Sprint 3.2: Security Testing
**Goal:** Identify security vulnerabilities

**Tasks:**
- [ ] Integrate OWASP ZAP or similar
  - Create `security-tests/` directory
  - Configure ZAP Docker container
  - Add to docker-compose.yml
- [ ] Add authentication bypass tests
  - Test JWT/session manipulation
  - Test authentication header tampering
  - Test privilege escalation
- [ ] Implement injection attack tests
  - SQL injection attempts
  - XSS payloads
  - LDAP injection
  - Command injection
- [ ] Create CSRF tests
  - Test CSRF token validation
  - Test cross-origin requests
- [ ] Add sensitive data exposure tests
  - Test password masking
  - Test credit card number exposure
  - Test PII in logs
- [ ] Implement security headers validation
  - Test CORS headers
  - Test Content-Security-Policy
  - Test X-Frame-Options
- [ ] Document security findings
  - Create `docs/SECURITY.md`
  - List vulnerabilities found
  - Document remediation steps

**Expected Outcome:** Security vulnerabilities identified and documented

**Files to Create:**
- `security-tests/injection/sql-injection-tests.ts`
- `security-tests/auth/authentication-bypass-tests.ts`
- `security-tests/xss/xss-tests.ts`
- `security-tests/csrf/csrf-tests.ts`
- `docs/SECURITY.md`

---

#### Sprint 3.3: Visual & Accessibility Testing
**Goal:** Ensure UI quality and WCAG compliance

**Tasks:**
- [ ] Configure Playwright visual comparisons
  - Create `ui-automation/visual-baselines/` directory
  - Add visual comparison configuration
  - Generate baseline screenshots
- [ ] Add visual regression tests
  - Test login page appearance
  - Test account overview layout
  - Test responsive design breakpoints
  - Test dark mode (if applicable)
- [ ] Integrate axe-core for a11y testing
  - Install `@axe-core/playwright`
  - Create `ui-automation/src/tests/accessibility.spec.ts`
  - Test all major pages
- [ ] Implement WCAG 2.1 compliance tests
  - Test keyboard navigation
  - Test screen reader compatibility
  - Test color contrast ratios
  - Test focus indicators
  - Test alt text for images
- [ ] Add accessibility reporting
  - Generate a11y report in Allure
  - Create accessibility score
  - Document violations
- [ ] Create visual regression CI workflow
  - Compare screenshots on PRs
  - Add visual diff comments
  - Require approval for visual changes
- [ ] Document accessibility standards
  - Create `docs/ACCESSIBILITY.md`
  - List WCAG requirements
  - Document remediation guide

**Expected Outcome:** Visual and accessibility quality assured

**Files to Create:**
- `ui-automation/src/tests/visual-regression.spec.ts`
- `ui-automation/src/tests/accessibility.spec.ts`
- `ui-automation/visual-baselines/` (directory with baseline images)
- `.github/workflows/visual-regression.yml`
- `docs/ACCESSIBILITY.md`

---

### Phase 4: Quality & DevEx (Week 7-8)

#### Sprint 4.1: Code Quality Gates
**Goal:** Enforce code quality standards

**Tasks:**
- [ ] Add ESLint + Prettier for TypeScript
  - Install eslint, prettier, eslint-config-prettier
  - Create `.eslintrc.js` with rules
  - Create `.prettierrc.js`
  - Add npm scripts for linting
- [ ] Configure Checkstyle/SpotBugs for Java
  - Add Maven plugins
  - Create `checkstyle.xml`
  - Configure SpotBugs rules
  - Add to Maven verify phase
- [ ] Install husky + lint-staged
  - Install husky and lint-staged
  - Configure pre-commit hook
  - Run linter on staged files
  - Run tests on pre-push
- [ ] Add commit message linting
  - Install commitlint
  - Configure conventional commits
  - Add commit-msg hook
- [ ] Create code review checklist
  - Add to `.github/PULL_REQUEST_TEMPLATE.md`
  - Document coding standards
  - Add to `docs/CONTRIBUTING.md`
- [ ] Configure IDE settings
  - Add `.editorconfig`
  - Create VS Code workspace settings
  - Document IDE setup

**Expected Outcome:** Consistent code quality, automated enforcement

**Files to Create:**
- `.eslintrc.js`
- `.prettierrc.js`
- `checkstyle.xml`
- `.husky/pre-commit`
- `.husky/commit-msg`
- `.commitlintrc.js`
- `.editorconfig`
- `.github/PULL_REQUEST_TEMPLATE.md`
- `docs/CONTRIBUTING.md`

---

#### Sprint 4.2: Coverage & Monitoring
**Goal:** Measure and improve test coverage

**Tasks:**
- [ ] Add Istanbul coverage for TypeScript
  - Install nyc
  - Configure coverage collection
  - Add npm script for coverage
  - Exclude non-testable files
- [ ] Add JaCoCo coverage for Java
  - Add JaCoCo Maven plugin
  - Configure coverage goals
  - Generate HTML reports
  - Configure exclusions
- [ ] Configure coverage thresholds
  - Set minimum 80% line coverage
  - Set minimum 70% branch coverage
  - Fail builds below thresholds
- [ ] Add coverage badges to README
  - Integrate with Codecov or Coveralls
  - Add badge markdown
  - Display coverage trends
- [ ] Create coverage trend reports
  - Track coverage over time
  - Identify coverage gaps
  - Create improvement plan
- [ ] Add mutation testing (optional)
  - Install Stryker for TypeScript
  - Install PITest for Java
  - Measure test quality

**Expected Outcome:** Visibility into test coverage, continuous improvement

**Files to Modify/Create:**
- `.nycrc` (nyc configuration)
- `pom.xml` (add JaCoCo plugin)
- `.github/workflows/coverage.yml`
- README.md (add badges)

---

#### Sprint 4.3: Documentation Enhancement
**Goal:** Comprehensive project documentation

**Tasks:**
- [ ] Create `docs/ARCHITECTURE.md`
  - Explain monorepo structure
  - Document design patterns used
  - Add architecture diagrams (Mermaid)
  - Explain module dependencies
- [ ] Create `docs/CONTRIBUTING.md`
  - Explain how to contribute
  - Document development workflow
  - Add code style guide
  - Explain commit conventions
- [ ] Create API documentation
  - Generate OpenAPI spec
  - Add Swagger UI
  - Document all endpoints
  - Add usage examples
- [ ] Add test writing guidelines
  - Create `docs/WRITING_TESTS.md`
  - Explain Page Object Model
  - Document fixture pattern
  - Add test examples
- [ ] Create troubleshooting guide
  - Document common issues
  - Add FAQ section
  - List known bugs
  - Document workarounds
- [ ] Improve inline documentation
  - Add JSDoc to all public methods
  - Add JavaDoc to all classes
  - Document complex logic
  - Add usage examples
- [ ] Create video tutorials (optional)
  - Record setup walkthrough
  - Demo test execution
  - Show debugging techniques
  - Publish to YouTube

**Expected Outcome:** New contributors can onboard easily

**Files to Create:**
- `docs/ARCHITECTURE.md`
- `docs/CONTRIBUTING.md`
- `docs/WRITING_TESTS.md`
- `docs/TROUBLESHOOTING.md`
- `docs/FAQ.md`
- `docs/diagrams/` (architecture diagrams)

---

### Phase 5: Scalability & Maintenance (Week 9-10)

#### Sprint 5.1: Environment Management
**Goal:** Proper environment separation

**Tasks:**
- [ ] Create environment-specific configs
  - Create `.env.development`
  - Create `.env.staging`
  - Create `.env.production`
  - Document differences
- [ ] Add environment selection script
  - Create `scripts/switch-env.sh`
  - Support environment argument
  - Validate environment config
  - Update .env symlink
- [ ] Implement secrets management
  - Integrate Vault or AWS Secrets Manager
  - Remove secrets from .env files
  - Add secrets loading at runtime
  - Document secrets setup
- [ ] Create environment validation
  - Add startup validation script
  - Check required environment variables
  - Validate service connectivity
  - Test credentials
- [ ] Document environment setup
  - Create `docs/ENVIRONMENTS.md`
  - Document each environment
  - List required variables
  - Add troubleshooting tips
- [ ] Add environment-specific CI workflows
  - Create separate workflows per environment
  - Add manual approval gates
  - Configure environment protection rules

**Expected Outcome:** Clean environment separation, secure secrets

**Files to Create:**
- `.env.development`
- `.env.staging`
- `.env.production`
- `scripts/switch-env.sh`
- `scripts/validate-env.sh`
- `docs/ENVIRONMENTS.md`

---

#### Sprint 5.2: Dependency Management
**Goal:** Keep dependencies secure and up-to-date

**Tasks:**
- [ ] Add Dependabot configuration
  - Create `.github/dependabot.yml`
  - Configure update schedule
  - Set reviewers
  - Configure auto-merge rules
- [ ] Create dependency update workflow
  - Automated testing of updates
  - Breaking change detection
  - Rollback strategy
- [ ] Add security vulnerability scanning
  - Enable GitHub security alerts
  - Add npm audit to CI
  - Add Maven OWASP dependency check
  - Configure Snyk or similar
- [ ] Implement automated dependency PRs
  - Configure auto-merge for patch updates
  - Require review for minor updates
  - Require approval for major updates
- [ ] Create Maven wrapper
  - Run `mvn wrapper:wrapper`
  - Commit mvnw and mvnw.cmd
  - Update documentation
  - Configure wrapper in CI
- [ ] Document dependency policy
  - Create `docs/DEPENDENCIES.md`
  - Explain update strategy
  - Document approved versions
  - List known issues

**Expected Outcome:** Dependencies stay secure and current

**Files to Create:**
- `.github/dependabot.yml`
- `api-automation/mvnw`
- `api-automation/mvnw.cmd`
- `api-automation/.mvn/`
- `docs/DEPENDENCIES.md`

---

#### Sprint 5.3: Advanced Reporting
**Goal:** Enhanced test result visibility

**Tasks:**
- [ ] Integrate test results with Slack/Teams
  - Create webhook integration
  - Send failure notifications
  - Add report links
  - Configure notification rules
- [ ] Create custom Allure widgets
  - Add custom test metadata
  - Create trend widgets
  - Add environment info widget
  - Create coverage widget
- [ ] Add historical trend analysis
  - Track test execution time trends
  - Monitor flaky test rate
  - Track coverage trends
  - Create regression detection
- [ ] Implement failure rate dashboards
  - Create Grafana dashboards
  - Track test reliability
  - Monitor infrastructure health
  - Add alerting
- [ ] Add test execution time analytics
  - Identify slow tests
  - Create optimization recommendations
  - Track performance improvements
  - Generate efficiency reports
- [ ] Create executive summary reports
  - High-level test status
  - Quality metrics
  - Risk assessment
  - Actionable recommendations
- [ ] Document reporting strategy
  - Create `docs/REPORTING.md`
  - Explain available reports
  - Document metric definitions
  - Add interpretation guide

**Expected Outcome:** Rich, actionable test insights

**Files to Create:**
- `.github/workflows/notify.yml`
- `shared/src/reporting/custom-allure-widgets.ts`
- `dashboards/grafana-config.json`
- `docs/REPORTING.md`

---

## 🎯 Quick Wins (Implement Immediately)

These improvements can be implemented in < 1 hour each with immediate impact:

### 1. Fix .gitignore
**Time:** 5 minutes
**Impact:** Prevent accidental commits of test artifacts

```gitignore
# Add to .gitignore

# Test Results
test-results/
playwright-report/
allure-results/
allure-report/
.allure/
reports/
coverage/
.nyc_output/

# Screenshots & Videos
screenshots/
videos/
trace/

# Build Artifacts
target/
dist/
build/

# IDE
.idea/
*.iml
.vscode/settings.json
.vscode/launch.json

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment
.env.local
.env.*.local
```

---

### 2. Add Maven Wrapper
**Time:** 10 minutes
**Impact:** Consistent Maven version across environments

```bash
cd api-automation
mvn wrapper:wrapper
git add mvnw mvnw.cmd .mvn/
git commit -m "chore: add Maven wrapper for version consistency"
```

**Update documentation:**
```markdown
# Replace all `mvn` commands with `./mvnw`
./mvnw test
./mvnw clean install
```

---

### 3. Create Basic CI Pipeline
**Time:** 30 minutes
**Impact:** Automated testing on every commit

**File:** `.github/workflows/ui-tests.yml`
```yaml
name: UI Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium

      - name: Run UI tests
        run: npm run test:ui
        env:
          CI: true

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: ui-automation/playwright-report/
          retention-days: 30

      - name: Upload Allure results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: allure-results
          path: ui-automation/allure-results/
          retention-days: 30
```

**File:** `.github/workflows/api-tests.yml`
```yaml
name: API Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Java
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'temurin'
          cache: maven

      - name: Run API tests
        run: cd api-automation && mvn test
        env:
          CI: true

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: api-test-results
          path: api-automation/target/surefire-reports/
          retention-days: 30

      - name: Upload Allure results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: allure-results-api
          path: api-automation/target/allure-results/
          retention-days: 30
```

---

### 4. Add Test Data Factory
**Time:** 20 minutes
**Impact:** Eliminate hardcoded test data

**File:** `shared/src/fixtures/user-factory.ts`
```typescript
/**
 * Test User Factory
 * Generates unique test users to avoid data conflicts
 */

export interface TestUser {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
}

/**
 * Creates a unique test user with timestamp-based username
 */
export const createTestUser = (overrides?: Partial<TestUser>): TestUser => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);

  return {
    username: `testuser_${timestamp}_${random}`,
    password: 'Password123!',
    firstName: 'Test',
    lastName: 'User',
    address: '123 Test St',
    city: 'Test City',
    state: 'CA',
    zipCode: '12345',
    phone: '555-1234',
    ssn: '123-45-6789',
    ...overrides
  };
};

/**
 * Creates a test user with specific characteristics
 */
export const createAdminUser = (): TestUser => {
  return createTestUser({
    firstName: 'Admin',
    lastName: 'User',
    username: `admin_${Date.now()}`
  });
};
```

**Update:** `shared/src/index.ts`
```typescript
export * from './config';
export * from './constants';
export * from './types';
export * from './fixtures/user-factory';
```

**Update:** `ui-automation/src/tests/login.spec.ts`
```typescript
import { test, expect } from '../fixtures/test-fixtures';
import { allure } from 'allure-playwright';
import { createTestUser } from '@aegisqa/shared';

test.describe('Login Functionality', () => {
  test('should login with dynamically created user', async ({ loginPage, accountsPage }) => {
    const testUser = createTestUser();
    // ... rest of test
  });
});
```

---

### 5. Add API Schema Validation
**Time:** 25 minutes
**Impact:** Detect API contract changes

**File:** `api-automation/src/test/resources/schemas/customer-schema.json`
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "firstName", "lastName"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^[0-9]+$"
    },
    "firstName": {
      "type": "string",
      "minLength": 1
    },
    "lastName": {
      "type": "string",
      "minLength": 1
    },
    "address": {
      "type": "object",
      "properties": {
        "street": { "type": "string" },
        "city": { "type": "string" },
        "state": { "type": "string" },
        "zipCode": { "type": "string" }
      }
    },
    "phoneNumber": {
      "type": "string"
    },
    "ssn": {
      "type": "string"
    }
  }
}
```

**Update:** `AuthenticationApiTest.java`
```java
import static io.restassured.module.jsv.JsonSchemaValidator.matchesJsonSchemaInClasspath;

@Test
@Story("Valid Login")
@Severity(SeverityLevel.CRITICAL)
@Description("Verify that login returns valid customer data matching schema")
public void testLoginWithValidCredentials() {
    logStep("Attempting login with valid credentials");

    Response response = apiClient.login(TEST_USERNAME, TEST_PASSWORD);

    logStep("Verifying response status code");
    assertThat(response.getStatusCode())
            .as("Status code should be 200")
            .isEqualTo(200);

    logStep("Validating response against JSON schema");
    response.then()
            .assertThat()
            .body(matchesJsonSchemaInClasspath("schemas/customer-schema.json"));

    logStep("Verifying customer data in response");
    String customerId = response.xmlPath().getString("customer.id");
    assertThat(customerId)
            .as("Customer ID should not be empty")
            .isNotEmpty();
}
```

---

### 6. Add Improved Error Logging
**Time:** 15 minutes
**Impact:** Faster debugging of failures

**File:** `shared/src/utils/logger.ts`
```typescript
import { allure } from 'allure-playwright';

export class TestLogger {
  static info(message: string, ...args: any[]): void {
    console.log(`[INFO] ${message}`, ...args);
    allure.step(message);
  }

  static error(message: string, error?: Error): void {
    console.error(`[ERROR] ${message}`, error);
    allure.step(`❌ ${message}`);
    if (error) {
      allure.attachment('Error Details', JSON.stringify({
        message: error.message,
        stack: error.stack,
      }, null, 2), 'application/json');
    }
  }

  static step(description: string): void {
    console.log(`[STEP] ${description}`);
    allure.step(description);
  }
}
```

**Update:** `BasePage.ts` to use logger
```typescript
import { TestLogger } from '@aegisqa/shared/utils/logger';

protected async safeClick(locator: Locator, options?: { timeout?: number }): Promise<void> {
  try {
    TestLogger.step(`Clicking element: ${locator}`);
    await locator.click({ timeout: options?.timeout ?? 5000 });
  } catch (error) {
    TestLogger.error(`Failed to click element: ${locator}`, error as Error);
    throw error;
  }
}
```

---

### 7. Add Status Badges to README
**Time:** 10 minutes
**Impact:** Visible project health

**Update:** `README.md`
```markdown
# AegisQA

![UI Tests](https://github.com/emredursun/aegisqa/workflows/UI%20Tests/badge.svg)
![API Tests](https://github.com/emredursun/aegisqa/workflows/API%20Tests/badge.svg)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)
![Java Version](https://img.shields.io/badge/java-17-orange)

> **AI-Driven Full Stack Test Automation Platform**
>
> Demonstrating Senior/Architect-Level Automation Expertise

[Rest of README...]
```

---

### 8. Create CONTRIBUTING.md
**Time:** 15 minutes
**Impact:** Guide new contributors

**File:** `docs/CONTRIBUTING.md`
```markdown
# Contributing to AegisQA

## Development Workflow

1. **Fork and Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/aegisqa.git
   cd aegisqa
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Follow coding standards in CLAUDE.md
   - Write tests for new features
   - Update documentation

4. **Run Tests**
   ```bash
   # UI tests
   npm run test:ui

   # API tests
   cd api-automation && mvn test
   ```

5. **Commit Changes**
   ```bash
   git commit -m "feat: add your feature description"
   ```
   Follow [Conventional Commits](https://www.conventionalcommits.org/)

6. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

## Commit Message Format

```
<type>: <description>

[optional body]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `chore`: Maintenance tasks

## Code Style

- **TypeScript:** Use strict mode, add types to all functions
- **Java:** Follow standard Java conventions, use Lombok annotations
- **Tests:** Follow AAA pattern (Arrange-Act-Assert)
- **Comments:** Explain "why" not "what"

## Pull Request Checklist

- [ ] Tests pass locally
- [ ] New tests added for new features
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] No merge conflicts

## Questions?

Contact: info.emredursun@gmail.com
```

---

## 📝 Populated CLAUDE.md for AegisQA

Here's the completed project intelligence file ready to be placed in the root directory:

```markdown
# CLAUDE.md - AegisQA Project Intelligence & Guidelines

## 1. Project Overview
**Name:** AegisQA
**Description:** AI-Driven Full Stack Test Automation Platform built with Playwright, REST Assured, and Google Gemini. A portfolio-grade project demonstrating Senior/Architect-level automation expertise with Page Object Model, clean architecture, and enterprise best practices.
**Primary Goal:** Showcase comprehensive testing across UI, API, and database layers with AI-powered test generation capabilities. Test against ParaBank demo banking application.

---

## 2. Environment & Terminal (Windows/Git Bash)
* **Shell:** Git Bash (MINGW64) is the primary shell.
* **Path Handling:** Always use forward slashes `/` for paths (Linux style) to ensure compatibility with Git Bash commands.
* **Package Manager:** npm (10.9.3) for TypeScript/UI tests, Maven (3.9.11) for Java/API tests
* **Node Version:** v22.20.0
* **Java Version:** 17.0.14
* **Docker:** Required for local services (ParaBank + PostgreSQL)

---

## 3. Critical Commands (The "Cheat Sheet")
*Use these commands to build, test, and run the project. Do not guess commands.*

### Root Level Commands
* **Install All Dependencies:** `npm install` (installs all workspace dependencies)
* **Start Local Services:** `docker-compose up -d` (starts ParaBank at :8080 and PostgreSQL at :5433)
* **Stop Services:** `docker-compose down`
* **Check Services Status:** `docker-compose ps`
* **View Service Logs:** `docker-compose logs -f parabank`
* **Generate Allure Report:** `npm run report` (serves combined Allure report)

### UI Automation (Playwright + TypeScript)
* **Navigate to Module:** `cd ui-automation`
* **Install Dependencies:** `npm install`
* **Run All Tests (Headless):** `npm test`
* **Run Tests with Browser Visible:** `npx playwright test --headed`
* **Run Tests in Slow Motion:** `npx playwright test --headed --slow-mo=1000`
* **Run Specific Test File:** `npx playwright test login.spec.ts`
* **Run Specific Browser:** `npx playwright test --project=chromium`
* **Debug Mode (Interactive):** `npx playwright test --debug`
* **UI Mode (Visual Test Runner):** `npx playwright test --ui`
* **Show HTML Report:** `npx playwright show-report`
* **Generate Allure Report:** `npx allure serve allure-results`
* **Install Playwright Browsers:** `npx playwright install`

### API Automation (REST Assured + Java + Maven)
* **Navigate to Module:** `cd api-automation`
* **Install Dependencies:** `mvn clean install`
* **Run All Tests:** `mvn test`
* **Run Specific Test Class:** `mvn test -Dtest=AuthenticationApiTest`
* **Run Specific Test Method:** `mvn test -Dtest=AuthenticationApiTest#testLoginWithValidCredentials`
* **Run with Verbose Output:** `mvn test -X`
* **Skip Tests:** `mvn clean install -DskipTests`
* **Generate Allure Report:** `mvn allure:serve`
* **Clean Build:** `mvn clean`
* **Compile Only:** `mvn compile`

### Database Operations
* **Connect to PostgreSQL:** `psql -h localhost -p 5433 -U aegisqa -d aegisqa_test`
* **Password:** `aegisqa_pass`
* **Run SQL Script:** `psql -h localhost -p 5433 -U aegisqa -d aegisqa_test -f script.sql`

### Git Operations
* **Status:** `git status`
* **Create Branch:** `git checkout -b feature/feature-name`
* **Stage Changes:** `git add file.ts` (prefer specific files over `git add .`)
* **Commit:** `git commit -m "feat: description"`
* **Push:** `git push origin branch-name`

---

## 4. Coding Standards & Style Guide

### Language & Formatting
* **Languages:** TypeScript (Strict Mode) for UI, Java 17 for API, SQL for database
* **Formatting:** Prettier for TypeScript, standard Java formatting (no custom formatter yet)
* **Line Length:** 100 characters max for TypeScript, 120 for Java
* **Indentation:** 2 spaces for TypeScript, 4 spaces for Java

### Naming Conventions
* **Variables/Functions:** `camelCase`
  - Examples: `getUserAccount`, `isVisible`, `loginPage`
* **Classes/Interfaces:** `PascalCase`
  - Examples: `LoginPage`, `ParaBankApiClient`, `TestConfig`
* **Constants:** `UPPER_SNAKE_CASE`
  - Examples: `TEST_TIMEOUT`, `MAX_RETRIES`, `API_BASE_URL`
* **Files:**
  - TypeScript: `kebab-case.ts` (e.g., `user-factory.ts`, `base-page.ts`)
  - Java: `PascalCase.java` (e.g., `AuthenticationApiTest.java`)
  - Test Files: `*.spec.ts` for Playwright, `*Test.java` for TestNG

### Error Handling
* **Always use try/catch** for API calls and risky operations
* **Log errors with context** using SLF4J (Java) or console.error (TypeScript)
* **Never swallow exceptions** - always log or rethrow
* **Add Allure step logging** for debugging failed tests
* **Provide meaningful error messages** with expected vs actual values

### Comments
* **Explain "why" not "what"** - code should be self-documenting
* **Add JSDoc/JavaDoc** for all public methods and classes
* **Document complex business logic** with inline comments
* **No commented-out code** - use git history instead
* **Keep comments up-to-date** when changing code

### Test Structure
* **Follow AAA pattern** - Arrange, Act, Assert
* **One assertion concept per test** - tests should verify one thing
* **Descriptive test names** - `should login with valid credentials` not `testLogin1`
* **Use Allure annotations** - @Feature, @Story, @Severity for traceability

---

## 5. Architectural Structure

### Monorepo Layout
```
aegisqa/
├── ui-automation/      # UI testing with Playwright
├── api-automation/     # API testing with REST Assured
├── db-automation/      # Database testing utilities
├── ai-engine/          # AI test generation (planned)
├── shared/             # Shared code and utilities
├── docs/               # Project documentation
└── docker-compose.yml  # Local services
```

### UI Automation Structure (`ui-automation/`)
```
ui-automation/
├── src/
│   ├── pages/              # Page Object Model
│   │   ├── BasePage.ts     # Abstract base class for all pages
│   │   ├── LoginPage.ts    # Login page implementation
│   │   ├── AccountsOverviewPage.ts
│   │   └── TransferFundsPage.ts
│   ├── tests/              # Test specifications
│   │   ├── login.spec.ts   # Login tests (6 tests)
│   │   └── accounts.spec.ts
│   └── fixtures/           # Test fixtures
│       └── test-fixtures.ts  # Dependency injection setup
├── playwright.config.ts    # Playwright configuration
├── package.json
└── tsconfig.json
```

### API Automation Structure (`api-automation/`)
```
api-automation/
├── src/
│   ├── main/java/com/aegisqa/
│   │   ├── clients/
│   │   │   └── ParaBankApiClient.java  # Singleton API client
│   │   └── config/
│   │       └── ConfigLoader.java       # Configuration management
│   └── test/java/com/aegisqa/
│       ├── base/
│       │   └── BaseApiTest.java        # Base test class
│       └── tests/
│           ├── AuthenticationApiTest.java
│           ├── AccountApiTest.java
│           └── TransferApiTest.java
├── pom.xml              # Maven dependencies
└── testng.xml           # TestNG suite configuration
```

### Shared Module Structure (`shared/`)
```
shared/
└── src/
    ├── config/          # Centralized configuration
    │   └── index.ts     # Config loader with types
    ├── constants/       # Shared constants
    │   └── endpoints.ts # API endpoints
    ├── types/           # TypeScript interfaces
    │   ├── user.ts      # User domain model
    │   └── account.ts   # Account domain model
    └── index.ts         # Module exports
```

### Key Architectural Rules

1. **Separation of Concerns**
   - Business logic resides in Page Objects or API Clients, **never in tests**
   - Tests should be declarative (describe "what" to test, not "how")
   - Keep UI logic separate from test logic

2. **Page Object Model (POM)**
   - All pages extend `BasePage`
   - Pages expose high-level actions (e.g., `login()`, not `fillUsername()`)
   - Locators are private to the page class
   - Pages return other page objects for navigation

3. **Dependency Injection**
   - Use Playwright fixtures for setup/teardown
   - Pages are injected into tests via fixtures
   - No manual page instantiation in tests

4. **API Client Pattern**
   - All API calls go through `ParaBankApiClient` singleton
   - Client methods return REST Assured `Response` objects
   - Tests perform assertions, not the client

5. **Configuration Management**
   - All configuration comes from environment variables
   - Never hardcode URLs, credentials, or timeouts
   - Use type-safe configuration interfaces
   - Provide sensible defaults for non-critical settings

6. **Assertion Strategy**
   - Use fluent assertions: `expect()` for Playwright, `assertThat()` for Java
   - Provide descriptive failure messages with `.as()` or `.describedAs()`
   - Assert on meaningful values, not implementation details

---

## 6. Workflow & Git Habits

### Commit Message Format
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short description>

[optional body]

[optional footer]
```

**Types:**
* `feat`: New feature
* `fix`: Bug fix
* `docs`: Documentation changes
* `style`: Code style changes (formatting, no logic change)
* `refactor`: Code refactoring (no behavior change)
* `test`: Adding or updating tests
* `chore`: Maintenance tasks (dependencies, build scripts)

**Examples:**
```
feat: add transfer funds page object and tests
fix: correct login error handling for empty credentials
docs: update README with new test commands
refactor: extract duplicate assertions into helper method
test: add edge case tests for account validation
chore: upgrade Playwright to v1.42.0
```

### Before Committing
- [ ] Run relevant tests (`npm test` or `mvn test`)
- [ ] Ensure all tests pass
- [ ] Check for linting errors (once linter is added)
- [ ] Update `.env.example` if environment variables changed
- [ ] Update documentation if public APIs changed
- [ ] Review your changes with `git diff`

### Branching Strategy
* **`main`** - Production-ready, stable code
* **`develop`** - Integration branch (if using GitFlow)
* **`feature/*`** - New features (e.g., `feature/add-bill-pay-tests`)
* **`fix/*`** - Bug fixes (e.g., `fix/login-timeout-issue`)
* **`docs/*`** - Documentation updates (e.g., `docs/add-architecture-guide`)
* **`chore/*`** - Maintenance (e.g., `chore/upgrade-dependencies`)

### Pull Request Process
1. Create feature branch from `main`
2. Make changes and commit following conventions
3. Push branch and create PR
4. Wait for CI tests to pass (once CI is set up)
5. Request review
6. Merge after approval

---

## 7. Testing Principles

### UI Testing with Playwright

**Core Principles:**
* Use Page Object Model pattern exclusively
* All pages extend `BasePage`
* Tests should read like user stories
* Leverage auto-waiting (avoid manual waits)
* Tests must be independent and parallelizable

**Locator Strategy (Priority Order):**
1. `data-testid` attributes (preferred, but ParaBank doesn't have them)
2. User-facing attributes (`role`, `aria-label`)
3. CSS selectors (`.login-button`, `#username`)
4. XPath (last resort, avoid if possible)

**Best Practices:**
```typescript
// ✅ Good - Declarative, uses Page Object
test('should login successfully', async ({ loginPage, accountsPage }) => {
  await loginPage.login(username, password);
  expect(await accountsPage.isLoggedIn()).toBe(true);
});

// ❌ Bad - Imperative, exposes implementation
test('should login', async ({ page }) => {
  await page.locator('#username').fill('user');
  await page.locator('#password').fill('pass');
  await page.locator('input[type="submit"]').click();
  await page.waitForURL('**/overview.htm');
});
```

**Fixture Pattern:**
* Use fixtures for setup/teardown
* Pages are injected via `test-fixtures.ts`
* No manual instantiation in tests
* Clean state between tests

**Allure Annotations:**
```typescript
await allure.feature('Authentication');
await allure.story('Successful Login');
await allure.severity('critical');
```

---

### API Testing with REST Assured

**Core Principles:**
* Use given-when-then structure
* All requests through `ParaBankApiClient`
* Validate status codes, headers, and response body
* Use AssertJ for fluent assertions
* Add request/response logging via Allure

**Test Structure:**
```java
@Test
@Story("Valid Login")
@Severity(SeverityLevel.CRITICAL)
public void testLoginWithValidCredentials() {
    // Arrange
    logStep("Attempting login with valid credentials");

    // Act
    Response response = apiClient.login(TEST_USERNAME, TEST_PASSWORD);

    // Assert
    logStep("Verifying response status code");
    assertThat(response.getStatusCode())
            .as("Status code should be 200")
            .isEqualTo(200);

    logStep("Verifying customer data in response");
    String customerId = response.xmlPath().getString("customer.id");
    assertThat(customerId)
            .as("Customer ID should not be empty")
            .isNotEmpty();
}
```

**What to Test:**
* **Happy path** - Valid inputs, successful responses
* **Error scenarios** - Invalid credentials, missing parameters
* **Boundary conditions** - Empty strings, null values, max lengths
* **Response format** - JSON/XML structure, data types
* **Performance** - Response times within acceptable range

**ParaBank Quirks:**
* Login endpoint returns 200 even for invalid credentials (check response body)
* Responses are in XML format by default
* Some endpoints have CORS restrictions

---

### Database Testing

**Core Principles:**
* Always clean up test data in teardown
* Use transactions for isolation
* Test data integrity constraints
* Validate stored procedures/functions
* Never leave orphaned test data

**Best Practices:**
* Create unique test data (timestamp-based IDs)
* Use database snapshots for complex scenarios
* Test constraint violations (NOT NULL, UNIQUE, FK)
* Verify cascading deletes
* Test transaction rollback behavior

---

### Test Organization

**File Naming:**
* UI: `feature-name.spec.ts` (e.g., `login.spec.ts`, `transfer-funds.spec.ts`)
* API: `FeatureApiTest.java` (e.g., `AuthenticationApiTest.java`)

**Test Naming:**
* Start with `should` for UI tests: `should login with valid credentials`
* Start with `test` for API tests: `testLoginWithValidCredentials`
* Be descriptive - explain what is being tested and expected outcome

**Test Data:**
* Use test data factories (not hardcoded values)
* Generate unique data per test run
* Document test data requirements

---

## 8. Environment Variables

### Required Variables

Create a `.env` file in the project root with these variables:

```env
# Application Environment
NODE_ENV=development

# ParaBank Demo Application
PARABANK_URL=http://localhost:8080/parabank
PARABANK_API_URL=http://localhost:8080/parabank/services

# Database (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432          # Internal port (mapped to 5433 externally)
DB_NAME=aegisqa_test
DB_USER=aegisqa
DB_PASSWORD=aegisqa_pass

# AI Provider (Google Gemini)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash

# Allure Reporting
ALLURE_RESULTS_DIR=./reports/allure-results
ALLURE_SERVER_URL=http://localhost:5050

# Test Configuration
TEST_TIMEOUT=30000    # 30 seconds (in milliseconds)
HEADLESS=true         # Set to false to see browser
SLOW_MO=0             # Slow down execution (ms), e.g., 1000 for debugging
```

### Environment-Specific Configuration

**Development (.env.development):**
```env
HEADLESS=false
SLOW_MO=500
TEST_TIMEOUT=60000
```

**CI (.env.ci):**
```env
HEADLESS=true
SLOW_MO=0
TEST_TIMEOUT=30000
NODE_ENV=ci
```

---

## 9. Agent-Specific Guidelines (Role Instructions)

### If you are acting as "The Architect":
* Focus on monorepo structure and workspace dependencies
* Ensure clean separation between UI/API/DB layers
* Design Page Objects following single responsibility principle
* Plan test data management strategy
* Create architecture diagrams (Mermaid)
* Output deliverables as Markdown files in `docs/`
* Consider scalability and maintainability
* Evaluate trade-offs between approaches

### If you are acting as "The QA Engineer":
* Prioritize test coverage (happy path + edge cases + error scenarios)
* Write tests following AAA pattern (Arrange-Act-Assert)
* Use Allure annotations for traceability (@Feature, @Story, @Severity)
* Test error scenarios (network failures, invalid data, race conditions)
* Ensure tests are deterministic and non-flaky
* Validate both success and failure paths
* Write clear, descriptive test names
* Document test data requirements

### If you are acting as "The DevOps Engineer":
* Focus on CI/CD pipeline configuration
* Ensure Docker Compose is production-ready
* Configure parallel test execution for speed
* Set up Allure report publishing
* Implement test result notifications (Slack/Teams)
* Configure environment-specific builds
* Optimize CI pipeline performance
* Set up monitoring and alerting

### If you are acting as "The Refactorer":
* Preserve existing test coverage (all tests must pass before and after)
* Extract duplicate code into BasePage/BaseApiTest
* Improve test readability and maintainability
* Follow DRY principle but avoid over-abstraction
* Update documentation when changing architecture
* Keep changes small and incremental
* Provide clear commit messages explaining refactoring rationale

### If you are acting as "The AI Engineer":
* Focus on Gemini API integration
* Design effective prompt templates
* Implement test generation logic
* Validate generated tests for correctness
* Add error handling for API failures
* Document AI capabilities and limitations
* Consider cost optimization (token usage)

---

## 10. Known Issues & Workarounds

### ParaBank Quirks
* **Issue:** Login endpoint returns 200 even for invalid credentials
  - **Workaround:** Check response body for error messages or empty customer data
* **Issue:** Some endpoints return XML instead of JSON
  - **Workaround:** Use `response.xmlPath()` instead of `jsonPath()`
* **Issue:** ParaBank can be slow to respond (especially first request)
  - **Workaround:** Increased timeout to 30 seconds, consider warm-up request

### Docker Port Conflicts
* **Issue:** PostgreSQL uses port 5433 externally (mapped to 5432 internally)
  - **Reason:** Avoid conflicts with local PostgreSQL installations on 5432
  - **Connection:** Use port 5433 when connecting from host machine

### Allure Reports
* **Issue:** Allure report command must be run from project root
  - **Workaround:** Always run `npm run report` from root, not submodules
  - **Reason:** Workspace configuration in root package.json

### Maven on Windows
* **Issue:** `mvn` command not found on some Windows systems
  - **Workaround:** Use `mvn.cmd` instead or add Maven to PATH
  - **Better Solution:** Use Maven wrapper (`./mvnw`) once added

### Playwright Browser Installation
* **Issue:** Browsers not found when running tests
  - **Workaround:** Run `npx playwright install` to download browsers
  - **Note:** Browsers are not included in npm install

### Test Flakiness
* **Issue:** Occasionally tests fail due to timing issues
  - **Workaround:** Playwright has built-in auto-waiting, but some ParaBank pages have dynamic content
  - **Solution:** Use `waitForNetworkIdle()` or wait for specific elements

---

## 11. Resources & References

### Application URLs (When Docker Running)
* **ParaBank App:** http://localhost:8080/parabank
* **PostgreSQL:** localhost:5433 (user: aegisqa, password: aegisqa_pass, db: aegisqa_test)
* **Allure Server:** http://localhost:5050 (if running)

### Official Documentation
* **Playwright:** https://playwright.dev/docs/intro
* **REST Assured:** https://rest-assured.io/
* **Allure Framework:** https://docs.qameta.io/allure/
* **TestNG:** https://testng.org/doc/documentation-main.html
* **AssertJ:** https://assertj.github.io/doc/
* **Google Gemini API:** https://ai.google.dev/docs

### ParaBank Resources
* **Live Demo:** https://parabank.parasoft.com/parabank
* **API Documentation:** https://parabank.parasoft.com/parabank/api-docs/index.html
* **SOAP Services:** http://localhost:8080/parabank/services/bank?wsdl
* **REST Services:** http://localhost:8080/parabank/services/

### Learning Resources
* **Page Object Model:** https://playwright.dev/docs/pom
* **Playwright Best Practices:** https://playwright.dev/docs/best-practices
* **REST Assured Tutorial:** https://www.baeldung.com/rest-assured-tutorial
* **Conventional Commits:** https://www.conventionalcommits.org/

### Project Resources
* **GitHub Repository:** https://github.com/emredursun/aegisqa
* **Author Website:** https://emredursun.nl
* **Author LinkedIn:** https://www.linkedin.com/in/emre-dursun-nl

---

## 12. Troubleshooting Guide

### Docker Issues

**Problem:** Docker Compose fails to start
**Solution:**
```bash
# Check if Docker Desktop is running
docker ps

# Check for port conflicts
netstat -an | grep 8080
netstat -an | grep 5433

# Remove old containers
docker-compose down -v
docker-compose up -d
```

**Problem:** ParaBank not accessible at localhost:8080
**Solution:**
```bash
# Check container status
docker-compose ps

# View ParaBank logs
docker-compose logs parabank

# Restart services
docker-compose restart parabank
```

### Test Execution Issues

**Problem:** UI tests fail with "Browser not found"
**Solution:**
```bash
cd ui-automation
npx playwright install chromium
```

**Problem:** API tests fail with "Connection refused"
**Solution:**
```bash
# Ensure ParaBank is running
curl http://localhost:8080/parabank

# Check environment variables
cat .env | grep PARABANK_URL
```

**Problem:** Tests are flaky (pass/fail inconsistently)
**Solution:**
* Increase timeout values in `.env`
* Use `waitForNetworkIdle()` in Page Objects
* Ensure test data is unique per test run
* Check for race conditions

### Build Issues

**Problem:** Maven build fails with "Cannot find symbol"
**Solution:**
```bash
cd api-automation
mvn clean install -U  # Force update dependencies
```

**Problem:** TypeScript compilation errors
**Solution:**
```bash
cd ui-automation
npm install  # Reinstall dependencies
npx tsc --noEmit  # Check for type errors
```

### Environment Issues

**Problem:** Environment variables not loaded
**Solution:**
* Ensure `.env` file exists in project root
* Check file encoding (should be UTF-8)
* Verify no extra spaces in variable names
* Restart terminal/IDE after creating .env

---

## 13. Performance Considerations

### Test Execution Speed
* **Parallel Execution:** Playwright runs tests in parallel by default
* **API Tests:** TestNG configured with 4 parallel threads
* **Optimization:** Use `fullyParallel: true` in Playwright config
* **Trade-off:** More parallelism = faster execution but higher resource usage

### Resource Usage
* **Browsers:** Chromium uses ~200-300 MB RAM per instance
* **Database:** PostgreSQL uses ~50-100 MB RAM
* **ParaBank:** Java app uses ~500 MB RAM
* **Recommendation:** 8 GB RAM minimum for comfortable development

### CI/CD Optimization
* **Browser Selection:** Run only Chromium on CI, all browsers on nightly builds
* **Retry Logic:** Configure 2-3 retries for flaky tests
* **Caching:** Cache npm modules and Maven dependencies
* **Artifacts:** Only keep reports for 30 days

---

## 14. Security Considerations

### Credentials Management
* **Never commit** `.env` file to git
* **Always use** `.env.example` as template
* **Consider:** Using secrets manager (Vault, AWS Secrets) for production
* **API Keys:** Store Gemini API key in environment variables only

### Test Data
* **Use synthetic data** - No real user information
* **Reset after tests** - Clean up sensitive test data
* **Mask in logs** - Don't log passwords or sensitive data

---

## 15. Common Test Patterns

### UI Test Pattern
```typescript
test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup: Navigate to starting point
  });

  test('should do something', async ({ customFixture }) => {
    // Arrange: Set up test data
    const testData = createTestUser();

    // Act: Perform action
    await customFixture.performAction(testData);

    // Assert: Verify outcome
    expect(await customFixture.getResult()).toBe(expected);
  });
});
```

### API Test Pattern
```java
@Test
@Feature("Feature Name")
@Story("User Story")
@Severity(SeverityLevel.CRITICAL)
public void testSomething() {
    // Arrange
    logStep("Setting up test data");
    String testData = createTestData();

    // Act
    logStep("Performing API request");
    Response response = apiClient.performAction(testData);

    // Assert
    logStep("Verifying response");
    assertThat(response.getStatusCode()).isEqualTo(200);
    assertThat(response.jsonPath().getString("field"))
            .as("Field should match expected value")
            .isEqualTo(expected);
}
```

---

## Conclusion

This CLAUDE.md file serves as the single source of truth for AegisQA project conventions, architecture, and best practices. When in doubt, refer to this document. When this document is unclear or outdated, update it to help future contributors.

**Keep this document updated as the project evolves!**
```

---

## 🎯 Implementation Priority Matrix

| Priority | Sprint | Effort | Impact | ROI |
|----------|--------|--------|--------|-----|
| 🔴 Critical | 1.1 - CI/CD | High | Very High | ⭐⭐⭐⭐⭐ |
| 🔴 Critical | 1.2 - Test Data | Medium | Very High | ⭐⭐⭐⭐⭐ |
| 🔴 Critical | 1.3 - Error Handling | Medium | High | ⭐⭐⭐⭐ |
| 🟡 High | 2.1 - AI Engine | Very High | High | ⭐⭐⭐⭐ |
| 🟡 High | 2.2 - DB Testing | Medium | Medium | ⭐⭐⭐ |
| 🟡 High | 2.3 - API Contracts | Medium | High | ⭐⭐⭐⭐ |
| 🟢 Medium | 3.1 - Performance | High | Medium | ⭐⭐⭐ |
| 🟢 Medium | 3.2 - Security | High | Medium | ⭐⭐⭐ |
| 🟢 Medium | 3.3 - Visual/A11y | High | Medium | ⭐⭐⭐ |
| 🔵 Low | 4.1 - Quality Gates | Medium | Medium | ⭐⭐⭐ |
| 🔵 Low | 4.2 - Coverage | Low | Low | ⭐⭐ |
| 🔵 Low | 4.3 - Docs | Medium | Low | ⭐⭐ |
| 🔵 Low | 5.1 - Environments | Low | Low | ⭐⭐ |
| 🔵 Low | 5.2 - Dependencies | Low | Medium | ⭐⭐⭐ |
| 🔵 Low | 5.3 - Reporting | Medium | Low | ⭐⭐ |

---

## 📊 Success Metrics

### Current State Baseline
- **Test Coverage:** ~20% (only login and basic account tests)
- **Test Execution Time:** Unknown (no CI)
- **Test Reliability:** Unknown (no historical data)
- **CI/CD:** None
- **Documentation:** 3/10 (README + LOCAL_DEVELOPMENT)

### Target State (After All Phases)
- **Test Coverage:** 80%+ line coverage, 70%+ branch coverage
- **Test Execution Time:** < 10 minutes for all tests
- **Test Reliability:** 95%+ pass rate
- **CI/CD:** Automated pipeline with quality gates
- **Documentation:** 9/10 (comprehensive docs for all aspects)
- **Security:** OWASP Top 10 tested
- **Performance:** SLAs defined and validated
- **Accessibility:** WCAG 2.1 Level AA compliance

### Key Performance Indicators (KPIs)
1. **Test Execution Frequency:** Daily → Multiple times per day
2. **Mean Time to Detect (MTTD):** Unknown → < 1 hour
3. **Mean Time to Repair (MTTR):** Unknown → < 4 hours
4. **Code Review Cycle Time:** Unknown → < 24 hours
5. **Deployment Frequency:** Manual → On-demand (CI/CD)

---

## 🚀 Next Steps & Recommendations

### Immediate Actions (This Week)
1. **Implement Quick Wins** - Start with .gitignore, Maven wrapper, and CI pipeline
2. **Prioritize Critical Issues** - Focus on CI/CD and test data management first
3. **Set Up Development Environment** - Ensure Docker, Node, Java are properly configured
4. **Create Project Board** - Use GitHub Projects to track sprint progress

### Short-Term (This Month)
1. **Complete Phase 1** - Foundation & Stability
2. **Start Phase 2** - Feature Completion (AI Engine, DB Testing)
3. **Document Progress** - Update README with completed features
4. **Gather Feedback** - If this is a portfolio project, share with peers for feedback

### Long-Term (Next 3 Months)
1. **Complete All Phases** - Following the roadmap
2. **Optimize CI/CD** - Fine-tune performance and reliability
3. **Publish Case Study** - Write blog post or portfolio article
4. **Present Project** - Prepare demo for interviews or conferences

### Continuous Improvement
- **Weekly:** Review test failures and fix flaky tests
- **Bi-weekly:** Update dependencies and security patches
- **Monthly:** Review test coverage and add missing tests
- **Quarterly:** Refactor and optimize codebase

---

## 📞 Support & Contact

**Project Owner:** Emre Dursun
**Email:** info.emredursun@gmail.com
**Website:** https://emredursun.nl
**LinkedIn:** https://www.linkedin.com/in/emre-dursun-nl
**GitHub:** https://github.com/emredursun/aegisqa

---

## 📄 Document Metadata

**Document Version:** 1.0.0
**Last Updated:** January 22, 2026
**Analysis Date:** January 22, 2026
**Analyzed By:** Claude Sonnet 4.5 (claude-sonnet-4-5-20250929)
**Project Version:** 0.1.0
**Status:** Draft - Awaiting Implementation

---

## Appendix A: Technology Version Matrix

| Technology | Current Version | Latest Stable | Recommendation |
|------------|----------------|---------------|----------------|
| Playwright | 1.41.0 | 1.49.0 | Update to 1.49.0 |
| REST Assured | 5.4.0 | 5.5.0 | Update to 5.5.0 |
| TestNG | 7.9.0 | 7.10.1 | Update to 7.10.1 |
| Allure | 2.25.0 | 2.30.0 | Update to 2.30.0 |
| Java | 17.0.14 | 17.0.14 LTS | Current (OK) |
| Node.js | 22.20.0 | 22.x LTS | Current (OK) |
| TypeScript | 5.3.3 | 5.7.2 | Update to 5.7.2 |
| PostgreSQL | 16 Alpine | 17 Alpine | Consider update |
| Maven | 3.9.11 | 3.9.11 | Current (OK) |

---

## Appendix B: Estimated Effort Breakdown

| Phase | Sprints | Total Hours | Weeks (40h/week) |
|-------|---------|-------------|------------------|
| Phase 1: Foundation | 3 | 60-80 | 1.5-2 |
| Phase 2: Features | 3 | 80-120 | 2-3 |
| Phase 3: Advanced | 3 | 100-140 | 2.5-3.5 |
| Phase 4: Quality | 3 | 60-80 | 1.5-2 |
| Phase 5: Scale | 3 | 40-60 | 1-1.5 |
| **Total** | **15** | **340-480** | **8.5-12** |

*Note: Estimates assume single developer working part-time. Adjust for team size and availability.*

---

## Appendix C: Glossary

| Term | Definition |
|------|------------|
| **AAA Pattern** | Arrange-Act-Assert test structure |
| **Allure** | Test reporting framework |
| **AssertJ** | Fluent assertion library for Java |
| **CI/CD** | Continuous Integration/Continuous Deployment |
| **DRY** | Don't Repeat Yourself principle |
| **Fixture** | Test setup and teardown code |
| **Flaky Test** | Test that intermittently fails without code changes |
| **Monorepo** | Single repository containing multiple projects |
| **POM** | Page Object Model design pattern |
| **REST Assured** | Java library for REST API testing |
| **SUT** | System Under Test (ParaBank) |
| **TestNG** | Testing framework for Java |
| **WCAG** | Web Content Accessibility Guidelines |

---

**End of Document**
