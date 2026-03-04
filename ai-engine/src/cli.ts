/**
 * AI Engine — CLI Interface
 *
 * Command-line tool for generating test cases and analyzing
 * existing tests using the AI engine.
 *
 * ## Usage
 * ```bash
 * # Generate test cases from a description
 * ts-node src/cli.ts generate --description "User login" --framework playwright --count 10
 *
 * # Analyze an existing test file
 * ts-node src/cli.ts analyze --file ../ui-automation/src/tests/login.spec.ts --type full
 *
 * # Generate tests for a specific ParaBank feature
 * ts-node src/cli.ts feature --name "bill-pay" --description "Pay bills from checking account"
 * ```
 *
 * @module cli
 */

import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { TestCaseGenerator } from './test-case-generator.js';
import { TestAnalyzer } from './test-analyzer.js';
import type { GenerationRequest, TestFramework } from './types.js';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// ═══════════════════════════════════════════════════════════
//  CLI ARGUMENT PARSING
// ═══════════════════════════════════════════════════════════

interface CLIArgs {
  command: 'generate' | 'analyze' | 'feature';
  description?: string;
  file?: string;
  framework?: TestFramework;
  count?: number;
  type?: 'coverage-gaps' | 'quality' | 'improvements' | 'full';
  name?: string;
  output?: string;
}

function parseArgs(): CLIArgs {
  const args = process.argv.slice(2);
  const command = args[0] as CLIArgs['command'];

  if (!command || !['generate', 'analyze', 'feature'].includes(command)) {
    printUsage();
    process.exit(1);
  }

  const parsed: CLIArgs = { command };

  for (let i = 1; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    const value = args[i + 1];

    switch (key) {
      case 'description': parsed.description = value; break;
      case 'file': parsed.file = value; break;
      case 'framework': parsed.framework = value as TestFramework; break;
      case 'count': parsed.count = parseInt(value, 10); break;
      case 'type': parsed.type = value as CLIArgs['type']; break;
      case 'name': parsed.name = value; break;
      case 'output': parsed.output = value; break;
    }
  }

  return parsed;
}

function printUsage(): void {
  console.log(`
AegisQA AI Engine CLI

Usage:
  ts-node src/cli.ts <command> [options]

Commands:
  generate    Generate test cases from a description
  analyze     Analyze an existing test file
  feature     Generate tests for a ParaBank feature

Options:
  --description <text>     Feature description (generate, feature)
  --file <path>            Test file to analyze (analyze)
  --framework <name>       Target framework: playwright, restassured (generate, feature)
  --count <number>         Number of test cases (generate)
  --type <type>            Analysis type: full, quality, coverage-gaps, improvements (analyze)
  --name <name>            Feature name (feature)
  --output <path>          Output file path (all commands)

Examples:
  ts-node src/cli.ts generate --description "User login with email and password" --framework playwright --count 10
  ts-node src/cli.ts analyze --file ../ui-automation/src/tests/login.spec.ts --type full
  ts-node src/cli.ts feature --name "bill-pay" --description "Pay bills from checking account" --framework playwright
  `);
}

// ═══════════════════════════════════════════════════════════
//  COMMAND HANDLERS
// ═══════════════════════════════════════════════════════════

async function handleGenerate(args: CLIArgs): Promise<void> {
  if (!args.description) {
    console.error('Error: --description is required for generate command');
    process.exit(1);
  }

  console.log('🤖 Generating test cases...\n');

  const generator = new TestCaseGenerator();
  const request: GenerationRequest = {
    description: args.description,
    framework: args.framework,
    count: args.count || 10,
    includeNegative: true,
    includeEdgeCases: true,
    includeBVA: true,
  };

  const result = await generator.generate(request);

  console.log(`✅ Generated ${result.testCases.length} test cases in ${result.metadata.durationMs}ms\n`);

  // Print summary
  for (const tc of result.testCases) {
    console.log(`  [${tc.priority.toUpperCase()}] ${tc.id}: ${tc.title}`);
    console.log(`    Type: ${tc.type} | Steps: ${tc.steps.length} | Tags: ${tc.tags.join(', ')}`);
    if (tc.code) {
      console.log(`    📝 Code generated (${tc.code.length} chars)`);
    }
    console.log('');
  }

  if (result.suggestions?.length) {
    console.log('💡 Suggestions:');
    result.suggestions.forEach(s => console.log(`  - ${s}`));
  }

  // Save output
  const outputPath = args.output || `./output/generated-tests-${Date.now()}.json`;
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`\n📄 Full output saved to: ${outputPath}`);

  // Print usage stats
  const stats = generator.getUsageStats();
  console.log(`\n📊 API Usage: ${stats.requestCount} requests, ${stats.totalTokens} tokens`);
}

async function handleAnalyze(args: CLIArgs): Promise<void> {
  if (!args.file) {
    console.error('Error: --file is required for analyze command');
    process.exit(1);
  }

  const filePath = path.resolve(args.file);
  if (!fs.existsSync(filePath)) {
    console.error(`Error: File not found: ${filePath}`);
    process.exit(1);
  }

  console.log(`🔍 Analyzing: ${filePath}\n`);

  const testCode = fs.readFileSync(filePath, 'utf-8');
  const analyzer = new TestAnalyzer();

  const result = await analyzer.analyze({
    testCode,
    filePath: args.file,
    analysisType: args.type || 'full',
  });

  // Print results
  console.log(`📊 Quality Score: ${result.qualityScore}/100`);
  console.log(`📈 Estimated Coverage: ${result.coverage.estimatedCoverage}%\n`);

  if (result.coverage.gaps.length > 0) {
    console.log('⚠️  Coverage Gaps:');
    result.coverage.gaps.forEach(g => console.log(`  - ${g}`));
    console.log('');
  }

  if (result.findings.length > 0) {
    console.log('🔎 Findings:');
    for (const f of result.findings) {
      const icon = f.severity === 'critical' ? '🔴' : f.severity === 'warning' ? '🟠' : '🔵';
      console.log(`  ${icon} [${f.category}] ${f.message}`);
      if (f.suggestion) {
        console.log(`     → ${f.suggestion}`);
      }
    }
    console.log('');
  }

  if (result.suggestions.length > 0) {
    console.log('💡 Suggestions:');
    result.suggestions.forEach(s => console.log(`  - ${s}`));
    console.log('');
  }

  if (result.suggestedTests.length > 0) {
    console.log(`📝 Suggested Additional Tests (${result.suggestedTests.length}):`);
    result.suggestedTests.forEach(tc => {
      console.log(`  - [${tc.priority}] ${tc.title}`);
    });
  }

  // Save output
  const outputPath = args.output || `./output/analysis-${path.basename(args.file, path.extname(args.file))}-${Date.now()}.json`;
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`\n📄 Full output saved to: ${outputPath}`);
}

async function handleFeature(args: CLIArgs): Promise<void> {
  if (!args.name || !args.description) {
    console.error('Error: --name and --description are required for feature command');
    process.exit(1);
  }

  console.log(`🤖 Generating tests for feature: ${args.name}\n`);

  const generator = new TestCaseGenerator();
  const result = await generator.generateForFeature(
    args.name,
    args.description,
    (args.framework as 'playwright' | 'restassured') || 'playwright'
  );

  console.log(`✅ Generated ${result.testCases.length} test cases in ${result.metadata.durationMs}ms\n`);

  for (const tc of result.testCases) {
    console.log(`  [${tc.priority.toUpperCase()}] ${tc.id}: ${tc.title}`);
  }

  // Save output
  const outputPath = args.output || `./output/feature-${args.name}-${Date.now()}.json`;
  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
  console.log(`\n📄 Full output saved to: ${outputPath}`);
}

// ═══════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════

async function main(): Promise<void> {
  const args = parseArgs();

  try {
    switch (args.command) {
      case 'generate':
        await handleGenerate(args);
        break;
      case 'analyze':
        await handleAnalyze(args);
        break;
      case 'feature':
        await handleFeature(args);
        break;
    }
  } catch (error) {
    console.error(`\n❌ Error: ${(error as Error).message}`);
    process.exit(1);
  }
}

main();
