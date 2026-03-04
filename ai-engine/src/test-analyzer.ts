/**
 * AI Engine — Test Analyzer
 *
 * Analyzes existing test code for quality, coverage gaps,
 * and improvement opportunities using Google Gemini.
 *
 * ## Usage
 * ```typescript
 * const analyzer = new TestAnalyzer();
 *
 * const result = await analyzer.analyze({
 *   testCode: fs.readFileSync('login.spec.ts', 'utf-8'),
 *   filePath: 'ui-automation/src/tests/login.spec.ts',
 *   analysisType: 'full',
 * });
 *
 * console.log(`Quality Score: ${result.qualityScore}/100`);
 * console.log(`Coverage Gaps: ${result.coverage.gaps.length}`);
 * ```
 *
 * @module test-analyzer
 */

import { GeminiClient } from './gemini-client.js';
import { SYSTEM_PROMPTS, buildAnalysisPrompt } from './prompts.js';
import type {
  AnalysisRequest,
  AnalysisResult,
  AnalysisFinding,
  GeneratedTestCase,
  AIEngineConfig,
  ApplicationContext,
} from './types.js';

/**
 * Default ParaBank context for analysis.
 */
const PARABANK_CONTEXT: ApplicationContext = {
  appName: 'ParaBank',
  appType: 'web',
  techStack: ['Playwright', 'TypeScript', 'RestAssured', 'Java', 'TestNG'],
  baseUrl: 'http://localhost:8080/parabank',
  userRoles: ['customer', 'admin'],
};

/**
 * AI-powered test suite analyzer.
 *
 * Uses Google Gemini to analyze existing test code and provide
 * actionable insights on quality, coverage, and improvements.
 */
export class TestAnalyzer {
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
   * Analyze test code for quality and coverage.
   *
   * @param request Analysis request with test code and options
   * @returns Analysis results with findings and suggestions
   */
  async analyze(request: AnalysisRequest): Promise<AnalysisResult> {
    const startTime = Date.now();

    // Enrich request with default context
    const enrichedRequest: AnalysisRequest = {
      ...request,
      context: request.context || this.defaultContext,
    };

    const prompt = buildAnalysisPrompt(enrichedRequest);

    const rawResult = await this.client.generateJSON<{
      qualityScore: number;
      coverage: {
        covered: string[];
        gaps: string[];
        estimatedCoverage: number;
      };
      findings: AnalysisFinding[];
      suggestions: string[];
      suggestedTests: GeneratedTestCase[];
    }>(prompt, SYSTEM_PROMPTS.TEST_ANALYZER);

    const durationMs = Date.now() - startTime;

    // Normalize and validate the result
    return this.normalizeResult(rawResult, durationMs);
  }

  /**
   * Analyze multiple test files and provide a consolidated report.
   *
   * @param files Array of { path, code } objects
   * @param analysisType Type of analysis to perform
   * @returns Consolidated analysis result
   */
  async analyzeMultiple(
    files: Array<{ path: string; code: string }>,
    analysisType: AnalysisRequest['analysisType'] = 'full'
  ): Promise<{
    individual: Map<string, AnalysisResult>;
    consolidated: {
      averageQualityScore: number;
      totalGaps: string[];
      totalFindings: AnalysisFinding[];
      topSuggestions: string[];
    };
  }> {
    const individual = new Map<string, AnalysisResult>();

    for (const file of files) {
      try {
        const result = await this.analyze({
          testCode: file.code,
          filePath: file.path,
          analysisType,
        });
        individual.set(file.path, result);
      } catch (error) {
        console.warn(`[AI] Failed to analyze ${file.path}: ${(error as Error).message}`);
      }
    }

    // Consolidate results
    const results = Array.from(individual.values());
    const averageQualityScore = results.length > 0
      ? Math.round(results.reduce((sum, r) => sum + r.qualityScore, 0) / results.length)
      : 0;

    const totalGaps = [...new Set(results.flatMap(r => r.coverage.gaps))];
    const totalFindings = results.flatMap(r => r.findings);
    const topSuggestions = [...new Set(results.flatMap(r => r.suggestions))].slice(0, 10);

    return {
      individual,
      consolidated: {
        averageQualityScore,
        totalGaps,
        totalFindings,
        topSuggestions,
      },
    };
  }

  /**
   * Quick quality check — returns just the score and critical findings.
   */
  async quickCheck(testCode: string, filePath?: string): Promise<{
    score: number;
    criticalFindings: AnalysisFinding[];
    topGaps: string[];
  }> {
    const result = await this.analyze({
      testCode,
      filePath,
      analysisType: 'quality',
    });

    return {
      score: result.qualityScore,
      criticalFindings: result.findings.filter(f => f.severity === 'critical'),
      topGaps: result.coverage.gaps.slice(0, 5),
    };
  }

  /**
   * Get usage statistics.
   */
  getUsageStats() {
    return this.client.getUsageStats();
  }

  // ── Private Methods ─────────────────────────────────────

  /**
   * Normalize and validate analysis results.
   */
  private normalizeResult(
    raw: {
      qualityScore: number;
      coverage: { covered: string[]; gaps: string[]; estimatedCoverage: number };
      findings: AnalysisFinding[];
      suggestions: string[];
      suggestedTests: GeneratedTestCase[];
    },
    durationMs: number
  ): AnalysisResult {
    return {
      qualityScore: Math.max(0, Math.min(100, raw.qualityScore || 0)),
      coverage: {
        covered: Array.isArray(raw.coverage?.covered) ? raw.coverage.covered : [],
        gaps: Array.isArray(raw.coverage?.gaps) ? raw.coverage.gaps : [],
        estimatedCoverage: Math.max(0, Math.min(100, raw.coverage?.estimatedCoverage || 0)),
      },
      findings: Array.isArray(raw.findings)
        ? raw.findings.map(f => ({
            severity: f.severity || 'info',
            category: f.category || 'best-practice',
            message: f.message || '',
            line: f.line,
            suggestion: f.suggestion,
          }))
        : [],
      suggestions: Array.isArray(raw.suggestions) ? raw.suggestions : [],
      suggestedTests: Array.isArray(raw.suggestedTests)
        ? raw.suggestedTests.map((tc, i) => ({
            id: tc.id || `TC-SUG-${String(i + 1).padStart(3, '0')}`,
            title: tc.title || '',
            description: tc.description || '',
            type: tc.type || 'functional',
            priority: tc.priority || 'medium',
            preconditions: tc.preconditions || [],
            steps: tc.steps || [],
            expectedResults: tc.expectedResults || [],
            testData: tc.testData || {},
            tags: tc.tags || [],
          }))
        : [],
      metadata: {
        model: this.client.getModelName(),
        timestamp: new Date().toISOString(),
        durationMs,
      },
    };
  }
}
