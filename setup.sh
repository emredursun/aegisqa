#!/usr/bin/env bash
# ============================================================
# AegisQA — Full Environment Setup (macOS / Linux)
# ============================================================
# Usage: ./setup.sh [--skip-docker] [--skip-k6]
# ============================================================

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ok()   { echo -e "  ${GREEN}✅ $1${NC}"; }
warn() { echo -e "  ${YELLOW}⚠️  $1${NC}"; }
fail() { echo -e "  ${RED}❌ $1${NC}"; exit 1; }
info() { echo -e "  ${BLUE}ℹ️  $1${NC}"; }

echo ""
echo "  ╔══════════════════════════════════════════════════════╗"
echo "  ║       AegisQA — Full Environment Setup              ║"
echo "  ║       AI-Driven Test Automation Platform             ║"
echo "  ╚══════════════════════════════════════════════════════╝"
echo ""

# ── Parse Arguments ──────────────────────────────────────────
SKIP_DOCKER=false
SKIP_K6=false
for arg in "$@"; do
    case $arg in
        --skip-docker) SKIP_DOCKER=true ;;
        --skip-k6)     SKIP_K6=true ;;
    esac
done

# ── Step 0: Pre-flight Checks ───────────────────────────────
echo "[0/7] Pre-flight checks..."

command -v node >/dev/null 2>&1 || fail "Node.js not found. Install from https://nodejs.org"
ok "Node.js $(node --version)"

command -v npm >/dev/null 2>&1 || fail "npm not found."
ok "npm v$(npm --version)"

if command -v java >/dev/null 2>&1; then
    ok "Java $(java -version 2>&1 | head -1)"
else
    warn "Java not found. API tests won't run. Install JDK 17+."
fi

# ── Step 1: Environment File ────────────────────────────────
echo ""
echo "[1/7] Checking environment configuration..."

if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        ok ".env created from .env.example"
        warn "Please edit .env and set required values (DB_PASSWORD, GEMINI_API_KEY)"
    else
        fail "No .env or .env.example found!"
    fi
else
    ok ".env already exists"
fi

# ── Step 2: Install Node Dependencies ───────────────────────
echo ""
echo "[2/7] Installing Node.js dependencies (workspaces)..."

npm install || fail "npm install failed"
ok "All workspace dependencies installed"

# ── Step 3: Build Shared Module ──────────────────────────────
echo ""
echo "[3/7] Building shared module..."

cd shared
npm run build || warn "Shared module build failed (non-critical)"
ok "Shared module built"
cd ..

# ── Step 4: Install Playwright Browsers ──────────────────────
echo ""
echo "[4/7] Installing Playwright browsers..."

npx playwright install --with-deps chromium firefox webkit || warn "Playwright browser install had issues"
ok "Playwright browsers installed"

# ── Step 5: Docker Setup ─────────────────────────────────────
echo ""
if [ "$SKIP_DOCKER" = true ]; then
    echo "[5/7] Docker setup skipped (--skip-docker)"
else
    echo "[5/7] Starting Docker containers..."

    if ! command -v docker >/dev/null 2>&1; then
        warn "Docker not found. Skip with --skip-docker"
        info "Install from https://www.docker.com/products/docker-desktop"
    else
        docker-compose up -d || warn "docker-compose up failed"
        ok "Docker containers started"
        echo "  ⏳ Waiting for ParaBank to be ready..."

        RETRIES=0
        MAX_RETRIES=30
        while [ $RETRIES -lt $MAX_RETRIES ]; do
            RETRIES=$((RETRIES + 1))
            if curl -sf http://localhost:8080/parabank >/dev/null 2>&1; then
                ok "ParaBank is ready!"
                break
            fi
            echo "     Attempt $RETRIES/$MAX_RETRIES — waiting 5s..."
            sleep 5
        done

        if [ $RETRIES -ge $MAX_RETRIES ]; then
            warn "ParaBank didn't respond after $MAX_RETRIES attempts"
        fi
    fi
fi

# ── Step 6: k6 Installation ─────────────────────────────────
echo ""
if [ "$SKIP_K6" = true ]; then
    echo "[6/7] k6 installation skipped (--skip-k6)"
else
    echo "[6/7] Checking k6 installation..."

    if command -v k6 >/dev/null 2>&1; then
        ok "$(k6 version) already installed"
    else
        info "k6 not found. Attempting installation..."

        if [[ "$OSTYPE" == "darwin"* ]]; then
            if command -v brew >/dev/null 2>&1; then
                brew install k6 && ok "k6 installed via Homebrew" || warn "k6 installation failed"
            else
                warn "Homebrew not found. Install k6 manually: https://grafana.com/docs/k6/latest/set-up/install-k6/"
            fi
        elif [[ "$OSTYPE" == "linux"* ]]; then
            if command -v apt-get >/dev/null 2>&1; then
                sudo gpg -k >/dev/null 2>&1
                sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
                    --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69 2>/dev/null
                echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | \
                    sudo tee /etc/apt/sources.list.d/k6.list >/dev/null
                sudo apt-get update -qq && sudo apt-get install -y k6 -qq && ok "k6 installed via apt" || warn "k6 apt install failed"
            else
                warn "Install k6 manually: https://grafana.com/docs/k6/latest/set-up/install-k6/"
            fi
        fi
    fi
fi

# ── Step 7: Maven Dependencies (API Tests) ──────────────────
echo ""
echo "[7/7] Installing Maven dependencies for API tests..."

cd api-automation
if [ -f mvnw ]; then
    chmod +x mvnw
    ./mvnw dependency:resolve -q 2>/dev/null && ok "Maven dependencies resolved" || warn "Maven dependency resolution had issues"
elif command -v mvn >/dev/null 2>&1; then
    mvn dependency:resolve -q 2>/dev/null && ok "Maven dependencies resolved" || warn "Maven dependency resolution had issues"
else
    warn "Maven not found. API tests require Maven."
fi
cd ..

# ── Summary ──────────────────────────────────────────────────
echo ""
echo "  ╔══════════════════════════════════════════════════════╗"
echo "  ║                  Setup Complete!                     ║"
echo "  ╠══════════════════════════════════════════════════════╣"
echo "  ║                                                      ║"
echo "  ║  Quick Start:                                        ║"
echo "  ║    UI Tests:    npm run test:ui                      ║"
echo "  ║    API Tests:   cd api-automation && ./mvnw test     ║"
echo "  ║    DB Tests:    npm run test:db                      ║"
echo "  ║    Perf Tests:  cd performance && npm run test:smoke ║"
echo "  ║    AI Engine:   npm run ai:generate                  ║"
echo "  ║                                                      ║"
echo "  ║  Visual Baseline (first time):                       ║"
echo "  ║    cd ui-automation                                  ║"
echo "  ║    npm run test:visual:update                        ║"
echo "  ║                                                      ║"
echo "  ║  ⚠️  Don't forget to:                                ║"
echo "  ║    1. Set GEMINI_API_KEY in .env                     ║"
echo "  ║    2. Set DB_PASSWORD in .env                        ║"
echo "  ║    3. Run docker-compose up -d (if not done)         ║"
echo "  ║                                                      ║"
echo "  ╚══════════════════════════════════════════════════════╝"
echo ""
