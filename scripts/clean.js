#!/usr/bin/env node
/**
 * AegisQA — Clean Script
 * Removes build artifacts, test results, and temporary files.
 *
 * Usage: node scripts/clean.js [--all]
 *   --all  Also removes node_modules (requires re-install)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const removeAll = process.argv.includes('--all');

const DIRS_TO_CLEAN = [
    // Test results
    'test-results',
    'ui-automation/test-results',
    'ui-automation/playwright-report',
    'ui-automation/reports',
    'ui-automation/blob-report',

    // Build artifacts
    'shared/dist',
    'ai-engine/dist',

    // Allure
    'reports/allure-results',
    'reports/allure-report',
    'ui-automation/allure-results',
    'ui-automation/allure-report',

    // API automation
    'api-automation/target',

    // Performance
    'performance/reports',
];

const DIRS_NODE_MODULES = [
    'node_modules',
    'ui-automation/node_modules',
    'db-automation/node_modules',
    'ai-engine/node_modules',
    'shared/node_modules',
];

function rmDir(dirPath) {
    const fullPath = path.join(ROOT, dirPath);
    if (fs.existsSync(fullPath)) {
        fs.rmSync(fullPath, { recursive: true, force: true });
        console.log(`  🗑️  Removed: ${dirPath}`);
        return true;
    }
    return false;
}

console.log('\n  AegisQA — Cleaning build artifacts...\n');

let cleaned = 0;

for (const dir of DIRS_TO_CLEAN) {
    if (rmDir(dir)) cleaned++;
}

if (removeAll) {
    console.log('\n  Removing node_modules (--all)...\n');
    for (const dir of DIRS_NODE_MODULES) {
        if (rmDir(dir)) cleaned++;
    }
}

console.log(`\n  ✅ Cleaned ${cleaned} directories.`);

if (removeAll) {
    console.log('  ℹ️  Run "npm install" to reinstall dependencies.\n');
} else {
    console.log('  ℹ️  Use --all to also remove node_modules.\n');
}
