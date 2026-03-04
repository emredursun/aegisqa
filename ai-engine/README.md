# AegisQA — AI Engine Module

## Overview
AI-powered test generation and analysis engine built on Google Gemini. Automatically generates comprehensive test cases from natural language descriptions and analyzes existing tests for quality and coverage gaps.

## Features

### 🤖 Test Case Generation
- Generate test cases from feature descriptions
- Support for multiple frameworks (Playwright, RestAssured)
- Automatic negative test case generation
- Edge case and boundary value analysis
- Generated executable test code

### 🔍 Test Analysis
- Quality scoring (0-100)
- Coverage gap identification
- Best practice validation
- Actionable improvement suggestions
- Suggested additional test cases

### 🖥️ CLI Interface
- Interactive command-line tool
- Batch file analysis
- JSON output for CI integration

## Prerequisites
- Node.js 18+
- Google Gemini API key (`GEMINI_API_KEY` environment variable)

## Installation
```bash
cd ai-engine
npm install
```

## Usage

### CLI — Generate Test Cases
```bash
# From a feature description
ts-node src/cli.ts generate \
  --description "User can transfer funds between checking and savings accounts" \
  --framework playwright \
  --count 10

# For a specific ParaBank feature
ts-node src/cli.ts feature \
  --name "bill-pay" \
  --description "Users can pay bills from their checking account to a payee" \
  --framework playwright
```

### CLI — Analyze Existing Tests
```bash
# Full analysis
ts-node src/cli.ts analyze \
  --file ../ui-automation/src/tests/login.spec.ts \
  --type full

# Coverage gap analysis only
ts-node src/cli.ts analyze \
  --file ../api-automation/src/test/java/com/aegisqa/tests/AccountApiTest.java \
  --type coverage-gaps
```

### Programmatic API
```typescript
import { TestCaseGenerator, TestAnalyzer } from '@aegisqa/ai-engine';

// Generate test cases
const generator = new TestCaseGenerator();
const result = await generator.generate({
  description: 'User login with username and password',
  framework: 'playwright',
  count: 10,
  includeNegative: true,
  includeEdgeCases: true,
  includeBVA: true,
});

console.log(`Generated ${result.testCases.length} test cases`);
for (const tc of result.testCases) {
  console.log(`[${tc.priority}] ${tc.title}`);
  if (tc.code) {
    console.log(tc.code);
  }
}

// Analyze existing tests
const analyzer = new TestAnalyzer();
const analysis = await analyzer.analyze({
  testCode: fs.readFileSync('login.spec.ts', 'utf-8'),
  filePath: 'login.spec.ts',
  analysisType: 'full',
});

console.log(`Quality Score: ${analysis.qualityScore}/100`);
console.log(`Coverage: ${analysis.coverage.estimatedCoverage}%`);
console.log(`Gaps: ${analysis.coverage.gaps.join(', ')}`);
```

## Configuration

### Environment Variables
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GEMINI_API_KEY` | ✅ | — | Google Gemini API key |
| `GEMINI_MODEL` | ❌ | `gemini-2.5-flash` | Gemini model to use |

### Programmatic Configuration
```typescript
const generator = new TestCaseGenerator({
  apiKey: 'your-api-key',
  model: 'gemini-2.5-flash',
  maxOutputTokens: 8192,
  temperature: 0.7,
  topP: 0.9,
  timeoutMs: 60000,
  maxRetries: 3,
});
```

## Directory Structure
```
ai-engine/
├── src/
│   ├── index.ts              # Public API exports
│   ├── types.ts              # TypeScript type definitions
│   ├── gemini-client.ts      # Google Gemini API client
│   ├── test-case-generator.ts # Test case generation engine
│   ├── test-analyzer.ts      # Test quality analyzer
│   ├── prompts.ts            # Prompt templates
│   └── cli.ts                # CLI interface
├── output/                   # Generated outputs (gitignored)
├── package.json
├── tsconfig.json
└── README.md
```

## Output Format

### Generated Test Cases
```json
{
  "testCases": [
    {
      "id": "TC-001",
      "title": "Valid login with correct credentials",
      "description": "Verify user can login with valid username and password",
      "type": "functional",
      "priority": "critical",
      "preconditions": ["User account exists", "Application is running"],
      "steps": [
        {
          "stepNumber": 1,
          "action": "Navigate to login page",
          "expectedResult": "Login form is displayed"
        }
      ],
      "expectedResults": ["User is redirected to accounts overview"],
      "testData": { "username": "john", "password": "demo" },
      "tags": ["login", "authentication", "smoke"],
      "code": "// Generated Playwright test code..."
    }
  ],
  "suggestions": ["Consider testing with expired sessions"]
}
```

### Analysis Results
```json
{
  "qualityScore": 78,
  "coverage": {
    "covered": ["Valid login", "Invalid credentials"],
    "gaps": ["Session timeout", "Concurrent logins", "Account lockout"],
    "estimatedCoverage": 65
  },
  "findings": [
    {
      "severity": "warning",
      "category": "assertion",
      "message": "Weak assertion on line 45",
      "suggestion": "Use specific status code assertion instead of range check"
    }
  ]
}
```
