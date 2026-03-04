/**
 * AegisQA AI Engine
 *
 * AI-powered test generation and analysis engine using Google Gemini.
 *
 * ## Modules
 * - {@link GeminiClient} — Core API client with retry and JSON parsing
 * - {@link TestCaseGenerator} — Generate test cases from feature descriptions
 * - {@link TestAnalyzer} — Analyze existing tests for quality and coverage
 * - {@link cli} — Command-line interface
 *
 * ## Quick Start
 * ```typescript
 * import { TestCaseGenerator, TestAnalyzer } from '@aegisqa/ai-engine';
 *
 * // Generate test cases
 * const generator = new TestCaseGenerator();
 * const tests = await generator.generate({
 *   description: 'User login with email and password',
 *   framework: 'playwright',
 *   count: 10,
 * });
 *
 * // Analyze existing tests
 * const analyzer = new TestAnalyzer();
 * const analysis = await analyzer.analyze({
 *   testCode: existingCode,
 *   analysisType: 'full',
 * });
 * ```
 *
 * @module ai-engine
 */

export { GeminiClient } from './gemini-client.js';
export { TestCaseGenerator } from './test-case-generator.js';
export { TestAnalyzer } from './test-analyzer.js';
export { SYSTEM_PROMPTS, buildGenerationPrompt, buildAnalysisPrompt, buildCodeGenerationPrompt } from './prompts.js';

export type {
  AIEngineConfig,
  GenerationRequest,
  GenerationResponse,
  GeneratedTestCase,
  TestStep,
  TestFramework,
  TestType,
  Priority,
  ApplicationContext,
  AnalysisRequest,
  AnalysisResult,
  AnalysisFinding,
} from './types.js';
