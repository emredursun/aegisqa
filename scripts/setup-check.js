#!/usr/bin/env node
/**
 * AegisQA — Setup Check Script
 * Quick pre-setup validation before npm install.
 *
 * Usage: node scripts/setup-check.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

console.log('\n  AegisQA — Pre-Setup Check\n');

// Check Node version
const nodeVersion = process.version;
const major = parseInt(nodeVersion.slice(1).split('.')[0]);
if (major < 20) {
    console.log(`  ❌ Node.js ${nodeVersion} is too old. Need >= 20.0.0`);
    console.log('     Download from: https://nodejs.org\n');
    process.exit(1);
}
console.log(`  ✅ Node.js ${nodeVersion}`);

// Check .env
if (!fs.existsSync(path.join(ROOT, '.env'))) {
    if (fs.existsSync(path.join(ROOT, '.env.example'))) {
        console.log('  ℹ️  No .env file found. Creating from .env.example...');
        fs.copyFileSync(path.join(ROOT, '.env.example'), path.join(ROOT, '.env'));
        console.log('  ✅ .env created. Please edit it with your values.');
    } else {
        console.log('  ⚠️  No .env or .env.example found.');
    }
} else {
    console.log('  ✅ .env file exists');
}

// Check package-lock.json
if (!fs.existsSync(path.join(ROOT, 'package-lock.json'))) {
    console.log('  ℹ️  No package-lock.json — will be created during install.');
} else {
    console.log('  ✅ package-lock.json exists');
}

console.log('\n  ✅ Pre-checks passed. Run: npm install\n');
