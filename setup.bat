@echo off
REM ============================================================
REM AegisQA — Full Environment Setup (Windows)
REM ============================================================
REM Usage: setup.bat [--skip-docker] [--skip-k6]
REM ============================================================

setlocal enabledelayedexpansion

echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║       AegisQA — Full Environment Setup              ║
echo  ║       AI-Driven Test Automation Platform             ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

REM ── Parse Arguments ────────────────────────────────────────
set SKIP_DOCKER=0
set SKIP_K6=0
for %%a in (%*) do (
    if "%%a"=="--skip-docker" set SKIP_DOCKER=1
    if "%%a"=="--skip-k6" set SKIP_K6=1
)

REM ── Step 0: Pre-flight Checks ─────────────────────────────
echo [0/7] Pre-flight checks...

where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo  ❌ Node.js not found. Install from https://nodejs.org
    exit /b 1
)

for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
echo  ✅ Node.js %NODE_VER%

where npm >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo  ❌ npm not found.
    exit /b 1
)

for /f "tokens=*" %%v in ('npm --version') do set NPM_VER=%%v
echo  ✅ npm v%NPM_VER%

where java >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo  ⚠️  Java not found. API tests won't run. Install JDK 17+.
) else (
    for /f "tokens=*" %%v in ('java -version 2^>^&1 ^| findstr /i "version"') do set JAVA_VER=%%v
    echo  ✅ !JAVA_VER!
)

REM ── Step 1: Environment File ──────────────────────────────
echo.
echo [1/7] Checking environment configuration...

if not exist .env (
    if exist .env.example (
        copy .env.example .env >nul
        echo  ✅ .env created from .env.example
        echo  ⚠️  Please edit .env and set required values (DB_PASSWORD, GEMINI_API_KEY)
    ) else (
        echo  ❌ No .env or .env.example found!
        exit /b 1
    )
) else (
    echo  ✅ .env already exists
)

REM ── Step 2: Install Node Dependencies ─────────────────────
echo.
echo [2/7] Installing Node.js dependencies (workspaces)...

call npm install
if %ERRORLEVEL% neq 0 (
    echo  ❌ npm install failed
    exit /b 1
)
echo  ✅ All workspace dependencies installed

REM ── Step 3: Build Shared Module ────────────────────────────
echo.
echo [3/7] Building shared module...

cd shared
call npm run build
if %ERRORLEVEL% neq 0 (
    echo  ⚠️  Shared module build failed (non-critical)
) else (
    echo  ✅ Shared module built
)
cd ..

REM ── Step 4: Install Playwright Browsers ────────────────────
echo.
echo [4/7] Installing Playwright browsers...

call npx playwright install --with-deps chromium firefox webkit
if %ERRORLEVEL% neq 0 (
    echo  ⚠️  Playwright browser install had issues
) else (
    echo  ✅ Playwright browsers installed
)

REM ── Step 5: Docker Setup ───────────────────────────────────
echo.
if %SKIP_DOCKER%==1 (
    echo [5/7] Docker setup skipped (--skip-docker)
) else (
    echo [5/7] Starting Docker containers...

    where docker >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo  ⚠️  Docker not found. Skip with --skip-docker
        echo     Install from https://www.docker.com/products/docker-desktop
    ) else (
        docker-compose up -d
        if %ERRORLEVEL% neq 0 (
            echo  ⚠️  docker-compose up failed
        ) else (
            echo  ✅ Docker containers started
            echo  ⏳ Waiting for ParaBank to be ready...

            set RETRIES=0
            :healthcheck
            if !RETRIES! geq 30 (
                echo  ⚠️  ParaBank didn't respond after 30 attempts
                goto :afterhealth
            )
            set /a RETRIES+=1
            timeout /t 5 /nobreak >nul
            curl -sf http://localhost:8080/parabank >nul 2>&1
            if %ERRORLEVEL% neq 0 (
                echo     Attempt !RETRIES!/30 — waiting...
                goto :healthcheck
            )
            echo  ✅ ParaBank is ready!
        )
    )
)
:afterhealth

REM ── Step 6: k6 Installation ────────────────────────────────
echo.
if %SKIP_K6%==1 (
    echo [6/7] k6 installation skipped (--skip-k6)
) else (
    echo [6/7] Checking k6 installation...

    where k6 >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo  k6 not found. Attempting installation...

        where choco >nul 2>&1
        if %ERRORLEVEL% neq 0 (
            where winget >nul 2>&1
            if %ERRORLEVEL% neq 0 (
                echo  ⚠️  Neither Chocolatey nor winget found.
                echo     Install k6 manually: https://grafana.com/docs/k6/latest/set-up/install-k6/
            ) else (
                echo  Installing k6 via winget...
                winget install k6 --accept-package-agreements --accept-source-agreements
                if %ERRORLEVEL% neq 0 (
                    echo  ⚠️  k6 installation via winget failed
                ) else (
                    echo  ✅ k6 installed via winget
                )
            )
        ) else (
            echo  Installing k6 via Chocolatey...
            choco install k6 -y
            if %ERRORLEVEL% neq 0 (
                echo  ⚠️  k6 installation via Chocolatey failed
            ) else (
                echo  ✅ k6 installed via Chocolatey
            )
        )
    ) else (
        for /f "tokens=*" %%v in ('k6 version') do set K6_VER=%%v
        echo  ✅ !K6_VER! already installed
    )
)

REM ── Step 7: Maven Dependencies (API Tests) ────────────────
echo.
echo [7/7] Installing Maven dependencies for API tests...

cd api-automation
if exist mvnw.cmd (
    call mvnw.cmd dependency:resolve -q
    if %ERRORLEVEL% neq 0 (
        echo  ⚠️  Maven dependency resolution had issues
    ) else (
        echo  ✅ Maven dependencies resolved
    )
) else (
    where mvn >nul 2>&1
    if %ERRORLEVEL% neq 0 (
        echo  ⚠️  Maven not found. API tests require Maven.
    ) else (
        call mvn dependency:resolve -q
        echo  ✅ Maven dependencies resolved
    )
)
cd ..

REM ── Summary ────────────────────────────────────────────────
echo.
echo  ╔══════════════════════════════════════════════════════╗
echo  ║                  Setup Complete!                     ║
echo  ╠══════════════════════════════════════════════════════╣
echo  ║                                                      ║
echo  ║  Quick Start:                                        ║
echo  ║    UI Tests:    npm run test:ui                      ║
echo  ║    API Tests:   cd api-automation ^&^& mvnw test       ║
echo  ║    DB Tests:    npm run test:db                      ║
echo  ║    Perf Tests:  cd performance ^&^& npm run test:smoke ║
echo  ║    AI Engine:   npm run ai:generate                  ║
echo  ║                                                      ║
echo  ║  Visual Baseline (first time):                       ║
echo  ║    cd ui-automation                                  ║
echo  ║    npm run test:visual:update                        ║
echo  ║                                                      ║
echo  ║  ⚠️  Don't forget to:                                ║
echo  ║    1. Set GEMINI_API_KEY in .env                     ║
echo  ║    2. Set DB_PASSWORD in .env                        ║
echo  ║    3. Run docker-compose up -d (if not done)         ║
echo  ║                                                      ║
echo  ╚══════════════════════════════════════════════════════╝
echo.

endlocal
