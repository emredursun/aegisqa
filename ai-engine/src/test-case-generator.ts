/**
 * AI Engine — Test Case Generator
 *
 * Generates comprehensive test cases from feature descriptions
 * using Google Gemini. Supports multiple test frameworks and
 * output formats.
 *
 * ## Usage
 * ```typescript
 * const generator = new TestCaseGenerator();
 *
 * const result = await generator.generate({
 *   description: 'User login with email and password',
 *   framework: 'playwright',
 *   count: 10,
 *   includeNegative: true,
 *   includeEdgeCases: true,
 * });
 *
 * console.log(result.testCases);
 * ```
 *
 * @module test-case-generator
 */

import { GeminiClient } from './gemini-client.js';
import { SYSTEM_PROMPTS, buildGenerationPrompt, buildCodeGenerationPrompt } from './prompts.js';
import type {
  GenerationRequest,
  GenerationResponse,
  GeneratedTestCase,
  AIEngineConfig,
  ApplicationContext,
} from './types.js';

/**
 * Default application context for ParaBank.
 */
const PARABANK_CONTEXT: ApplicationContext = {
  appName: 'ParaBank',
  appType: 'web',
  techStack: ['Java/Spring', 'JSP', 'REST API', 'PostgreSQL'],
  baseUrl: 'http://localhost:8080/parabank',
  userRoles: ['customer', 'admin'],
  constraints: [
    'Legacy web application with limited modern UI features',
    'API supports both XML and JSON via content negotiation',
    'Uses session-based authentication (JSESSIONID)',
    'Test user: john/demo (customerId: 12212, accountId: 13344)',
  ],
};

/**
 * AI-powered test case generator.
 *
 * Uses Google Gemini to generate comprehensive test cases
 * from natural language feature descriptions.
 */
export class TestCaseGenerator {
  private readonly client: GeminiClient;
  private readonly defaultContext: ApplicationContext;

  constructor(
    configOverrides: Partial<AIEngineConfig> = {},
    defaultContext?: ApplicationContext
  ) {
    this.client = new GeminiClient(configOverrides);
    this.defaultContext = defaultContext || PARABANK_CONTEXT;
  }

  /**
   * Generate test cases from a feature description.
   *
   * @param request Generation request with feature description and options
   * @returns Generated test cases with metadata
   */
  async generate(request: GenerationRequest): Promise<GenerationResponse> {
    const startTime = Date.now();

    // Merge default context
    const enrichedRequest: GenerationRequest = {
      ...request,
      context: request.context || this.defaultContext,
      count: request.count || 10,
      includeNegative: request.includeNegative ?? true,
      includeEdgeCases: request.includeEdgeCases ?? true,
    };

    const prompt = buildGenerationPrompt(enrichedRequest);

    const rawResponse = await this.client.generateJSON<{
      testCases: GeneratedTestCase[];
      suggestions?: string[];
    }>(prompt, SYSTEM_PROMPTS.TEST_GENERATOR);

    // Validate and normalize test cases
    const testCases = this.normalizeTestCases(rawResponse.testCases || []);

    // Generate code if framework specified
    if (enrichedRequest.framework && testCases.length > 0) {
      await this.generateCodeForTestCases(testCases, enrichedRequest.framework, enrichedRequest.context);
    }

    const durationMs = Date.now() - startTime;
    const usage = this.client.getUsageStats();

    return {
      testCases,
      metadata: {
        model: this.client.getModelName(),
        timestamp: new Date().toISOString(),
        tokensUsed: usage.totalTokens,
        durationMs,
        request: enrichedRequest,
      },
      suggestions: rawResponse.suggestions || [],
    };
  }

  /**
   * Generate test cases for a specific ParaBank feature.
   * Convenience method with pre-configured context.
   *
   * @param feature Feature name (e.g., 'login', 'transfer', 'bill-pay')
   * @param description Detailed feature description
   * @param framework Target framework
   */
  async generateForFeature(
    feature: string,
    description: string,
    framework: 'playwright' | 'restassured' = 'playwright'
  ): Promise<GenerationResponse> {
    return this.generate({
      description: `ParaBank ${feature} feature: ${description}`,
      framework,
      count: 10,
      includeNegative: true,
      includeEdgeCases: true,
      includeBVA: true,
      context: this.defaultContext,
      additionalInstructions: `Focus on the ${feature} functionality of ParaBank banking application.`,
    });
  }

  /**
   * Generate code for a single test case.
   *
   * @param testCase Test case to generate code for
   * @param framework Target framework
   * @returns Generated code string
   */
  async generateCode(
    testCase: GeneratedTestCase,
    framework: 'playwright' | 'restassured'
  ): Promise<string> {
    const prompt = buildCodeGenerationPrompt(
      {
        title: testCase.title,
        description: testCase.description,
        steps: testCase.steps.map(s => ({
          action: s.action,
          expectedResult: s.expectedResult,
        })),
      },
      framework,
      this.defaultContext
    );

    const code = await this.client.generateContent(
      prompt,
      SYSTEM_PROMPTS.CODE_GENERATOR
    );

    // Clean up code (remove markdown fences if present)
    return this.cleanCode(code);
  }

  /**
   * Get usage statistics.
   */
  getUsageStats() {
    return this.client.getUsageStats();
  }

  // ── Private Methods ─────────────────────────────────────

  /**
   * Generate code for multiple test cases.
   */
  private async generateCodeForTestCases(
    testCases: GeneratedTestCase[],
    framework: 'playwright' | 'restassured' | 'k6' | 'generic',
    context?: ApplicationContext
  ): Promise<void> {
    if (framework === 'k6' || framework === 'generic') return;

    // Generate code for up to 5 test cases (to manage API usage)
    const casesToGenerate = testCases.slice(0, 5);

    for (const testCase of casesToGenerate) {
      try {
        const prompt = buildCodeGenerationPrompt(
          {
            title: testCase.title,
            description: testCase.description,
            steps: testCase.steps.map(s => ({
              action: s.action,
              expectedResult: s.expectedResult,
            })),
          },
          framework,
          context
        );

        const code = await this.client.generateContent(
          prompt,
          SYSTEM_PROMPTS.CODE_GENERATOR
        );

        testCase.code = this.cleanCode(code);
        testCase.framework = framework;
      } catch (error) {
        console.warn(`[AI] Failed to generate code for "${testCase.title}": ${(error as Error).message}`);
      }
    }
  }

  /**
   * Normalize and validate generated test cases.
   */
  private normalizeTestCases(testCases: GeneratedTestCase[]): GeneratedTestCase[] {
    return testCases.map((tc, index) => ({
      id: tc.id || `TC-${String(index + 1).padStart(3, '0')}`,
      title: tc.title || `Test Case ${index + 1}`,
      description: tc.description || '',
      type: tc.type || 'functional',
      priority: tc.priority || 'medium',
      preconditions: Array.isArray(tc.preconditions) ? tc.preconditions : [],
      steps: Array.isArray(tc.steps)
        ? tc.steps.map((s, i) => ({
            stepNumber: s.stepNumber || i + 1,
            action: s.action || '',
            expectedResult: s.expectedResult || '',
            data: s.data,
          }))
        : [],
      expectedResults: Array.isArray(tc.expectedResults) ? tc.expectedResults : [],
      testData: tc.testData || {},
      tags: Array.isArray(tc.tags) ? tc.tags : [],
      code: tc.code,
      framework: tc.framework,
    }));
  }

  /**
   * Clean generated code by removing markdown fences.
   */
  private cleanCode(code: string): string {
    return code
      .replace(/^```(?:typescript|java|javascript)?\s*\n?/, '')
      .replace(/\n?```\s*$/, '')
      .trim();
  }
}
