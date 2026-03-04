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
* **Run Specific Test File:** `npx playwright test login.spec.ts`
* **Debug Mode (Interactive):** `npx playwright test --debug`
* **UI Mode (Visual Test Runner):** `npx playwright test --ui`
* **Show HTML Report:** `npx playwright show-report`
* **Generate Allure Report:** `npx allure serve allure-results`
* **Install Playwright Browsers:** `npx playwright install`

### API Automation (REST Assured + Java + Maven)
* **Navigate to Module:** `cd api-automation`
* **Install Dependencies:** `./mvnw clean install`
* **Run All Tests:** `./mvnw test`
* **Run Specific Test Class:** `./mvnw test -Dtest=AuthenticationApiTest`
* **Run with Verbose Output:** `./mvnw test -X`
* **Generate Allure Report:** `./mvnw allure:serve`

### Database Operations
* **Connect to PostgreSQL:** `psql -h localhost -p 5433 -U aegisqa -d aegisqa_test`
* **Password:** `aegisqa_pass`

### Git Operations
* **Status:** `git status`
* **Create Branch:** `git checkout -b feature/feature-name`
* **Commit:** `git commit -m "feat: description"`
* **Push:** `git push origin branch-name`

---

## 4. Coding Standards & Style Guide

### Language & Formatting
* **Languages:** TypeScript (Strict Mode) for UI, Java 17 for API, SQL for database
* **Formatting:** Prettier for TypeScript, standard Java formatting
* **Line Length:** 100 characters max for TypeScript, 120 for Java
* **Indentation:** 2 spaces for TypeScript, 4 spaces for Java

### Naming Conventions
* **Variables/Functions:** `camelCase`
* **Classes/Interfaces:** `PascalCase`
* **Constants:** `UPPER_SNAKE_CASE`
* **Files:**
  - TypeScript: `kebab-case.ts` (e.g., `user-factory.ts`)
  - Java: `PascalCase.java` (e.g., `AuthenticationApiTest.java`)
  - Test Files: `*.spec.ts` for Playwright, `*Test.java` for TestNG

### Error Handling
* **Always use try/catch** for API calls and risky operations
* **Log errors with context** using `TestLogger` (TS) or SLF4J (Java)
* **Never swallow exceptions** - always log or rethrow
* **Add Allure step logging** for debugging failed tests

### Test Structure
* **Follow AAA pattern** - Arrange, Act, Assert
* **One assertion concept per test**
* **Descriptive test names** - `should login with valid credentials`
* **Use Allure annotations** - @Feature, @Story, @Severity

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

### Key Architectural Rules
1. **Separation of Concerns:** Business logic in Page Objects or API Clients, never in tests.
2. **Page Object Model (POM):** All pages extend `BasePage`.
3. **Dependency Injection:** Use Playwright fixtures for setup/teardown.
4. **Configuration Management:** All configuration from environment variables via `shared/src/config`.
5. **Assertion Strategy:** Use fluent assertions (`expect()` or `assertThat()`).

---

## 6. Known Issues & Workarounds
* **ParaBank Login:** Returns 200 even for invalid credentials (check body).
* **XML Responses:** Some endpoints return XML (use `xmlPath()`).
* **Docker Ports:** PostgreSQL on 5433 to avoid local conflicts.
* **Test Flakiness:** Use `safeClick` and `waitForNetworkIdle()` in `BasePage`.

---

**Keep this document updated as the project evolves!**
