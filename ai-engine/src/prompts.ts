/**
 * AI Engine — Prompt Templates
 *
 * Structured prompt templates for test case generation and analysis.
 * Each template is designed for optimal output from Gemini models.
 *
 * @module prompts
 */

import type {
  GenerationRequest,
  AnalysisRequest,
  ApplicationContext,
} from './types.js';

// ═══════════════════════════════════════════════════════════
//  SYSTEM PROMPTS
// ═══════════════════════════════════════════════════════════

export const SYSTEM_PROMPTS = {
  TEST_GENERATOR: `You are an expert Senior QA Engineer with 15+ years of experience in test automation.
You specialize in creating comprehensive, maintainable, and effective test cases.

Your test cases follow these principles:
- Each test has a single, clear responsibility
- Tests are independent and can run in any order
- Test data is self-contained (no external dependencies)
- Assertions are specific and meaningful
- Edge cases and boundary values are always considered
- Negative testing is as important as positive testing
- Tests follow the Arrange-Act-Assert pattern

You always output valid JSON matching the requested schema.`,

  TEST_ANALYZER: `You are an expert QA Architect who reviews test suites for quality, coverage, and best practices.
You provide actionable, specific feedback with concrete examples.

Your analysis covers:
- Test coverage gaps (missing scenarios, edge cases)
- Assertion quality (specificity, completeness)
- Test maintainability (DRY, page object usage, fixtures)
- Performance considerations (unnecessary waits, parallel execution)
- Best practice adherence (naming, structure, documentation)

You always output valid JSON matching the requested schema.`,

  CODE_GENERATOR: `You are an expert test automation engineer who writes production-quality test code.
You follow the coding standards and patterns of the target framework exactly.

For Playwright tests:
- Use test.describe() for grouping
- Use proper fixtures and page objects
- Use web-first assertions (expect(locator).toBeVisible())
- Include Allure reporting annotations
- Use centralized timeouts from @shared/constants

For RestAssured tests:
- Use proper request specifications
- Include Allure annotations (@Epic, @Feature, @Story)
- Use AssertJ assertions
- Follow builder pattern for requests

You output only valid, compilable code with no placeholders.`,
} as const;

// ═══════════════════════════════════════════════════════════
//  GENERATION PROMPTS
// ═══════════════════════════════════════════════════════════

/**
 * Build a test case generation prompt.
 */
export function buildGenerationPrompt(request: GenerationRequest): string {
  const contextBlock = request.context
    ? buildContextBlock(request.context)
    : '';

  const testTypeList = request.testTypes?.length
    ? `Focus on these test types: ${request.testTypes.join(', ')}`
    : 'Include a mix of functional, integration, and edge case tests';

  const negativeBlock = request.includeNegative !== false
    ? 'Include negative test cases (invalid inputs, error scenarios, unauthorized access).'
    : '';

  const edgeCaseBlock = request.includeEdgeCases !== false
    ? 'Include edge cases (empty values, maximum lengths, special characters, concurrent operations).'
    : '';

  const bvaBlock = request.includeBVA
    ? 'Apply Boundary Value Analysis — test at boundaries, just inside, and just outside valid ranges.'
    : '';

  const frameworkBlock = request.framework
    ? `Generate executable test code for the ${request.framework} framework.`
    : 'Generate test cases in structured format (no code).';

  const additionalBlock = request.additionalInstructions
    ? `Additional instructions: ${request.additionalInstructions}`
    : '';

  return `
## Task
Generate ${request.count || 10} comprehensive test cases for the following feature/requirement.

## Feature Description
${request.description}

${contextBlock}

## Requirements
- ${testTypeList}
- ${negativeBlock}
- ${edgeCaseBlock}
- ${bvaBlock}
- ${frameworkBlock}
- Each test case must have: id, title, description, type, priority, preconditions, steps, expectedResults, testData, tags
- ${additionalBlock}

## Output Format
Respond with a JSON object matching this schema:
\`\`\`json
{
  "testCases": [
    {
      "id": "TC-001",
      "title": "string",
      "description": "string",
      "type": "functional|integration|e2e|api|performance|security",
      "priority": "critical|high|medium|low",
      "preconditions": ["string"],
      "steps": [
        {
          "stepNumber": 1,
          "action": "string",
          "expectedResult": "string",
          "data": "optional string"
        }
      ],
      "expectedResults": ["string"],
      "testData": { "key": "value" },
      "tags": ["string"]${request.framework ? ',\n      "code": "string"' : ''}
    }
  ],
  "suggestions": ["Additional coverage suggestions"]
}
\`\`\`

Respond ONLY with valid JSON. No markdown, no explanations.
`.trim();
}

/**
 * Build a test code generation prompt.
 */
export function buildCodeGenerationPrompt(
  testCase: { title: string; description: string; steps: Array<{ action: string; expectedResult: string }> },
  framework: 'playwright' | 'restassured',
  context?: ApplicationContext
): string {
  const contextBlock = context ? buildContextBlock(context) : '';

  if (framework === 'playwright') {
    return `
## Task
Generate a complete Playwright test file for the following test case.

## Test Case
- Title: ${testCase.title}
- Description: ${testCase.description}
- Steps:
${testCase.steps.map((s, i) => `  ${i + 1}. Action: ${s.action} → Expected: ${s.expectedResult}`).join('\n')}

${contextBlock}

## Requirements
- Use TypeScript with Playwright Test
- Import from '../fixtures/test-fixtures' for custom fixtures
- Use Allure annotations (epic, feature, story, severity)
- Use centralized timeouts: import { Timeouts } from '@shared/constants/timeouts'
- Use Page Object pattern where appropriate
- Use web-first assertions (expect(locator).toBeVisible(), etc.)
- Include proper test.describe() grouping
- Handle dynamic content with proper waits
- Add meaningful assertion messages with .as() or custom messages

## Output
Respond with ONLY the TypeScript code. No markdown fences, no explanations.
`.trim();
  }

  return `
## Task
Generate a complete RestAssured/TestNG test class for the following test case.

## Test Case
- Title: ${testCase.title}
- Description: ${testCase.description}
- Steps:
${testCase.steps.map((s, i) => `  ${i + 1}. Action: ${s.action} → Expected: ${s.expectedResult}`).join('\n')}

${contextBlock}

## Requirements
- Use Java with RestAssured and TestNG
- Use Allure annotations (@Epic, @Feature, @Story, @Severity)
- Use AssertJ assertions with .as() descriptions
- Use ParaBankApiClient for API calls
- Include proper @BeforeClass setup
- Use @DataProvider for parameterized tests where appropriate
- Follow existing package structure: com.aegisqa.tests

## Output
Respond with ONLY the Java code. No markdown fences, no explanations.
`.trim();
}

// ═══════════════════════════════════════════════════════════
//  ANALYSIS PROMPTS
// ═══════════════════════════════════════════════════════════

/**
 * Build a test analysis prompt.
 */
export function buildAnalysisPrompt(request: AnalysisRequest): string {
  const contextBlock = request.context
    ? buildContextBlock(request.context)
    : '';

  const analysisScope = {
    'coverage-gaps': 'Focus on identifying missing test scenarios, untested edge cases, and coverage gaps.',
    'quality': 'Focus on assertion quality, test independence, maintainability, and best practices.',
    'improvements': 'Focus on concrete improvements: better assertions, refactoring opportunities, missing validations.',
    'full': 'Perform a comprehensive analysis covering coverage, quality, and improvements.',
  }[request.analysisType];

  return `
## Task
Analyze the following test code and provide a detailed quality assessment.

## Analysis Scope
${analysisScope}

${request.filePath ? `## File: ${request.filePath}` : ''}

## Test Code
\`\`\`
${request.testCode}
\`\`\`

${contextBlock}

## Output Format
Respond with a JSON object matching this schema:
\`\`\`json
{
  "qualityScore": 75,
  "coverage": {
    "covered": ["List of scenarios covered by existing tests"],
    "gaps": ["List of missing scenarios that should be tested"],
    "estimatedCoverage": 70
  },
  "findings": [
    {
      "severity": "critical|warning|info",
      "category": "assertion|coverage|maintainability|performance|best-practice",
      "message": "Description of the finding",
      "line": null,
      "suggestion": "How to fix this"
    }
  ],
  "suggestions": ["High-level improvement suggestions"],
  "suggestedTests": [
    {
      "id": "TC-NEW-001",
      "title": "Suggested test case title",
      "description": "What this test should verify",
      "type": "functional",
      "priority": "high",
      "preconditions": [],
      "steps": [{"stepNumber": 1, "action": "...", "expectedResult": "..."}],
      "expectedResults": ["..."],
      "testData": {},
      "tags": []
    }
  ]
}
\`\`\`

Respond ONLY with valid JSON. No markdown, no explanations.
`.trim();
}

// ═══════════════════════════════════════════════════════════
//  HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════

function buildContextBlock(context: ApplicationContext): string {
  const lines = [
    '## Application Context',
    `- Name: ${context.appName}`,
    `- Type: ${context.appType}`,
  ];

  if (context.techStack?.length) {
    lines.push(`- Tech Stack: ${context.techStack.join(', ')}`);
  }
  if (context.baseUrl) {
    lines.push(`- Base URL: ${context.baseUrl}`);
  }
  if (context.userRoles?.length) {
    lines.push(`- User Roles: ${context.userRoles.join(', ')}`);
  }
  if (context.constraints?.length) {
    lines.push(`- Constraints: ${context.constraints.join('; ')}`);
  }

  return lines.join('\n');
}
