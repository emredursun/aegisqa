#!/usr/bin/env node
/**
 * AegisQA — Health Check Script
 * Checks if ParaBank and other services are running and responsive.
 *
 * Usage: node scripts/health-check.js
 */

const http = require('http');
const { execSync } = require('child_process');

const SERVICES = [
    {
        name: 'ParaBank Web UI',
        url: 'http://localhost:8080/parabank',
        timeout: 5000,
    },
    {
        name: 'ParaBank REST API',
        url: 'http://localhost:8080/parabank/services/bank/customers/12212',
        timeout: 5000,
    },
];

async function checkService(service) {
    return new Promise((resolve) => {
        const startTime = Date.now();
        const req = http.get(service.url, { timeout: service.timeout }, (res) => {
            const duration = Date.now() - startTime;
            resolve({
                name: service.name,
                status: res.statusCode < 500 ? 'UP' : 'DOWN',
                statusCode: res.statusCode,
                responseTime: `${duration}ms`,
            });
        });

        req.on('error', () => {
            resolve({
                name: service.name,
                status: 'DOWN',
                statusCode: null,
                responseTime: null,
            });
        });

        req.on('timeout', () => {
            req.destroy();
            resolve({
                name: service.name,
                status: 'TIMEOUT',
                statusCode: null,
                responseTime: `>${service.timeout}ms`,
            });
        });
    });
}

async function checkDocker() {
    try {
        const output = execSync('docker-compose ps --format json 2>/dev/null || docker-compose ps 2>/dev/null', {
            encoding: 'utf-8',
            timeout: 10000,
        });
        return { status: 'running', output: output.trim() };
    } catch {
        return { status: 'not-running', output: null };
    }
}

async function main() {
    console.log('\n  ╔══════════════════════════════════════════════════════╗');
    console.log('  ║       AegisQA — Service Health Check                ║');
    console.log('  ╚══════════════════════════════════════════════════════╝\n');

    // Check Docker
    console.log('  Docker:');
    const docker = await checkDocker();
    if (docker.status === 'running') {
        console.log('  ✅ Docker containers are running');
        if (docker.output) {
            docker.output.split('\n').forEach(line => {
                if (line.trim()) console.log(`     ${line.trim()}`);
            });
        }
    } else {
        console.log('  ⚠️  Docker containers not detected');
        console.log('     Run: npm run docker:up');
    }

    // Check services
    console.log('\n  Services:');
    let allUp = true;

    for (const service of SERVICES) {
        const result = await checkService(service);
        if (result.status === 'UP') {
            console.log(`  ✅ ${result.name} — ${result.status} (${result.statusCode}) [${result.responseTime}]`);
        } else {
            console.log(`  ❌ ${result.name} — ${result.status}`);
            allUp = false;
        }
    }

    console.log('');
    if (allUp) {
        console.log('  🎉 All services are healthy!');
    } else {
        console.log('  ⚠️  Some services are down. Run: npm run docker:up');
    }
    console.log('');
}

main().catch(console.error);
