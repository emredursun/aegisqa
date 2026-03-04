#!/usr/bin/env node
/**
 * AegisQA — Setup Verification Script
 * Checks that all required tools and configurations are in place.
 *
 * Usage: node scripts/verify-setup.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const results = {
    passed: [],
    warnings: [],
    failed: [],
};

function check(name, fn) {
    try {
        const result = fn();
        if (result === true) {
            results.passed.push(name);
            console.log(`  ✅ ${name}`);
        } else if (result === 'warn') {
            results.warnings.push(name);
            console.log(`  ⚠️  ${name}`);
        }
    } catch (e) {
        results.failed.push(`${name}: ${e.message}`);
        console.log(`  ❌ ${name}: ${e.message}`);
    }
}

function commandExists(cmd) {
    try {
        execSync(`${process.platform === 'win32' ? 'where' : 'which'} ${cmd}`, { stdio: 'ignore' });
        return true;
    } catch {
        return false;
    }
}

function getVersion(cmd) {
    try {
        return execSync(cmd, { encoding: 'utf-8' }).trim();
    } catch {
        return null;
    }
}

console.log('\n  ╔══════════════════════════════════════════════════════╗');
console.log('  ║       AegisQA — Setup Verification                  ║');
console.log('  ╚══════════════════════════════════════════════════════╝\n');

// ── Runtime Checks ──────────────────────────────────────────
console.log('  Runtime:');

check('Node.js >= 20', () => {
    const ver = process.version;
    const major = parseInt(ver.slice(1).split('.')[0]);
    if (major < 20) throw new Error(`Found ${ver}, need >= 20`);
    console.log(`         ${ver}`);
    return true;
});

check('npm', () => {
    const ver = getVersion('npm --version');
    if (!ver) throw new Error('not found');
    console.log(`         v${ver}`);
    return true;
});

check('Java (for API tests)', () => {
    if (!commandExists('java')) {
        console.log('         Not found — API tests will not run');
        return 'warn';
    }
    return true;
});

check('Maven (for API tests)', () => {
    if (!commandExists('mvn') && !fs.existsSync(path.join(ROOT, 'api-automation', 'mvnw.cmd'))) {
        console.log('         Not found — API tests will not run');
        return 'warn';
    }
    return true;
});

check('Docker', () => {
    if (!commandExists('docker')) {
        console.log('         Not found — cannot start ParaBank');
        return 'warn';
    }
    return true;
});

check('k6 (for performance tests)', () => {
    if (!commandExists('k6')) {
        console.log('         Not found — performance tests will not run');
        return 'warn';
    }
    const ver = getVersion('k6 version');
    if (ver) console.log(`         ${ver}`);
    return true;
});

// ── File Checks ─────────────────────────────────────────────
console.log('\n  Configuration:');

check('.env file exists', () => {
    if (!fs.existsSync(path.join(ROOT, '.env'))) throw new Error('Missing — run: cp .env.example .env');
    return true;
});

check('.env has DB_PASSWORD', () => {
    const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf-8');
    const match = env.match(/^DB_PASSWORD=(.+)$/m);
    if (!match || !match[1].trim() || match[1].trim() === '') {
        console.log('         Not set — database tests will fail');
        return 'warn';
    }
    return true;
});

check('.env has GEMINI_API_KEY', () => {
    const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf-8');
    const match = env.match(/^GEMINI_API_KEY=(.+)$/m);
    if (!match || !match[1].trim() || match[1].trim() === '') {
        console.log('         Not set — AI Engine will not work');
        return 'warn';
    }
    return true;
});

// ── Module Checks ───────────────────────────────────────────
console.log('\n  Modules:');

const modules = [
    { name: 'shared', dir: 'shared', checkBuild: true },
    { name: 'ui-automation', dir: 'ui-automation', checkBuild: false },
    { name: 'db-automation', dir: 'db-automation', checkBuild: false },
    { name: 'ai-engine', dir: 'ai-engine', checkBuild: false },
    { name: 'api-automation', dir: 'api-automation', checkBuild: false },
    { name: 'performance', dir: 'performance', checkBuild: false },
];

for (const mod of modules) {
    check(`${mod.name} exists`, () => {
        const dir = path.join(ROOT, mod.dir);
        if (!fs.existsSync(dir)) throw new Error(`Directory not found: ${mod.dir}`);
        return true;
    });

    if (mod.dir !== 'api-automation' && mod.dir !== 'performance') {
        check(`${mod.name}/node_modules`, () => {
            const nm = path.join(ROOT, mod.dir, 'node_modules');
            // In workspaces, node_modules might be at root
            const rootNm = path.join(ROOT, 'node_modules');
            if (!fs.existsSync(nm) && !fs.existsSync(rootNm)) {
                throw new Error('Not installed — run: npm install');
            }
            return true;
        });
    }

    if (mod.checkBuild) {
        check(`${mod.name}/dist`, () => {
            const dist = path.join(ROOT, mod.dir, 'dist');
            if (!fs.existsSync(dist)) {
                console.log('         Not built — run: npm run build:shared');
                return 'warn';
            }
            return true;
        });
    }
}

// ── Docker Health Check ─────────────────────────────────────
console.log('\n  Services:');

check('ParaBank (localhost:8080)', () => {
    try {
        execSync('curl -sf http://localhost:8080/parabank --max-time 5', { stdio: 'ignore' });
        return true;
    } catch {
        console.log('         Not running — run: npm run docker:up');
        return 'warn';
    }
});

// ── Summary ─────────────────────────────────────────────────
console.log('\n  ────────────────────────────────────────────────────');
console.log(`  ✅ Passed:   ${results.passed.length}`);
console.log(`  ⚠️  Warnings: ${results.warnings.length}`);
console.log(`  ❌ Failed:   ${results.failed.length}`);

if (results.failed.length > 0) {
    console.log('\n  Failed checks:');
    results.failed.forEach(f => console.log(`    • ${f}`));
    process.exit(1);
} else if (results.warnings.length > 0) {
    console.log('\n  ⚠️  Setup is partial — some features may not work.');
    process.exit(0);
} else {
    console.log('\n  🎉 All checks passed! AegisQA is ready.');
    process.exit(0);
}
