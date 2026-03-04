/**
 * AI Engine — Type Definitions
 *
 * Core types for the AI-powered test generation and analysis engine.
 *
 * @module types
 */

// ═══════════════════════════════════════════════════════════
//  TEST CASE TYPES
// ═══════════════════════════════════════════════════════════

/** Supported test frameworks for code generation */
export type TestFramework = 'playwright' | 'restassured' | 'k6' | 'generic';

/** Test case priority levels */
export type Priority = 'critical' | 'high' | 'medium' | 'low';

/** Test case types */
export type TestType = 'functional' | 'integration' | 'e2e' | 'api' | 'performance' | 'security' | 'accessibility';

/**
 * Generated test case structure.
 */
export interface GeneratedTestCase {
  /** Unique identifier */
  id: string;
  /** Test case title */
  title: string;
  /** Detailed description */
  description: string;
  /** Test type classification */
  type: TestType;
  /** Priority level */
  priority: Priority;
  /** Preconditions required */
  preconditions: string[];
  /** Step-by-step test steps */
  steps: TestStep[];
  /** Expected results */
  expectedResults: string[];
  /** Test data requirements */
  testData: Record<string, string>;
  /** Associated tags/labels */
  tags: string[];
  /** Generated code (if framework specified) */
  code?: string;
  /** Target framework */
  framework?: TestFramework;
}

/**
 * Individual test step.
 */
export interface TestStep {
  /** Step number */
  stepNumber: number;
  /** Action to perform */
  action: string;
  /** Expected result of this step */
  expectedResult: string;
  /** Test data for this step */
  data?: string;
}

// ═══════════════════════════════════════════════════════════
//  GENERATION REQUEST TYPES
// ═══════════════════════════════════════════════════════════

/**
 * Request to generate test cases.
 */
export interface GenerationRequest {
  /** Feature or requirement description */
  description: string;
  /** Application context */
  context?: ApplicationContext;
  /** Target test framework */
  framework?: TestFramework;
  /** Number of test cases to generate */
  count?: number;
  /** Types of tests to generate */
  testTypes?: TestType[];
  /** Include negative test cases */
  includeNegative?: boolean;
  /** Include edge cases */
  includeEdgeCases?: boolean;
  /** Include boundary value analysis */
  includeBVA?: boolean;
  /** Custom instructions */
  additionalInstructions?: string;
}

/**
 * Application context for better test generation.
 */
export interface ApplicationContext {
  /** Application name */
  appName: string;
  /** Application type (web, api, mobile) */
  appType: 'web' | 'api' | 'mobile' | 'desktop';
  /** Technology stack */
  techStack?: string[];
  /** Base URL */
  baseUrl?: string;
  /** Available user roles */
  userRoles?: string[];
  /** Known constraints or limitations */
  constraints?: string[];
}

/**
 * Response from test case generation.
 */
export interface GenerationResponse {
  /** Generated test cases */
  testCases: GeneratedTestCase[];
  /** Generation metadata */
  metadata: {
    /** Model used */
    model: string;
    /** Generation timestamp */
    timestamp: string;
    /** Total tokens used */
    tokensUsed?: number;
    /** Generation duration in ms */
    durationMs: number;
    /** Original request */
    request: GenerationRequest;
  };
  /** Suggestions for additional coverage */
  suggestions?: string[];
}

// ═══════════════════════════════════════════════════════════
//  ANALYSIS TYPES
// ═══════════════════════════════════════════════════════════

/**
 * Request to analyze existing tests.
 */
export interface AnalysisRequest {
  /** Test code to analyze */
  testCode: string;
  /** File path for context */
  filePath?: string;
  /** What to analyze */
  analysisType: 'coverage-gaps' | 'quality' | 'improvements' | 'full';
  /** Application context */
  context?: ApplicationContext;
}

/**
 * Test analysis result.
 */
export interface AnalysisResult {
  /** Overall quality score (0-100) */
  qualityScore: number;
  /** Coverage assessment */
  coverage: {
    /** Covered scenarios */
    covered: string[];
    /** Missing scenarios (gaps) */
    gaps: string[];
    /** Coverage percentage estimate */
    estimatedCoverage: number;
  };
  /** Quality findings */
  findings: AnalysisFinding[];
  /** Improvement suggestions */
  suggestions: string[];
  /** Suggested additional test cases */
  suggestedTests: GeneratedTestCase[];
  /** Analysis metadata */
  metadata: {
    model: string;
    timestamp: string;
    durationMs: number;
  };
}

/**
 * Individual analysis finding.
 */
export interface AnalysisFinding {
  /** Finding severity */
  severity: 'critical' | 'warning' | 'info';
  /** Finding category */
  category: 'assertion' | 'coverage' | 'maintainability' | 'performance' | 'best-practice';
  /** Finding description */
  message: string;
  /** Line number (if applicable) */
  line?: number;
  /** Suggested fix */
  suggestion?: string;
}

// ═══════════════════════════════════════════════════════════
//  CONFIGURATION TYPES
// ═══════════════════════════════════════════════════════════

/**
 * AI Engine configuration.
 */
export interface AIEngineConfig {
  /** Google Gemini API key */
  apiKey: string;
  /** Model name (default: gemini-2.5-flash) */
  model: string;
  /** Maximum tokens in response */
  maxOutputTokens: number;
  /** Temperature (0-2, lower = more deterministic) */
  temperature: number;
  /** Top-P sampling */
  topP: number;
  /** Request timeout in ms */
  timeoutMs: number;
  /** Maximum retries on failure */
  maxRetries: number;
}
