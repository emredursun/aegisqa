/**
 * AI Engine — Gemini API Client
 *
 * Provides a managed interface to the Google Gemini API with:
 * - Automatic retry with exponential backoff
 * - Token usage tracking
 * - Response validation
 * - Structured JSON output parsing
 *
 * ## Usage
 * ```typescript
 * const client = new GeminiClient({ apiKey: process.env.GEMINI_API_KEY! });
 * const response = await client.generateContent('Your prompt here');
 * const json = await client.generateJSON<MyType>('Return JSON...', mySchema);
 * ```
 *
 * @module gemini-client
 */

import {
  GoogleGenerativeAI,
  GenerativeModel,
  type GenerateContentResult,
  type GenerationConfig,
} from '@google/generative-ai';
import type { AIEngineConfig } from './types.js';

/**
 * Default AI Engine configuration.
 */
const DEFAULT_CONFIG: AIEngineConfig = {
  apiKey: '',
  model: 'gemini-2.5-flash',
  maxOutputTokens: 8192,
  temperature: 0.7,
  topP: 0.9,
  timeoutMs: 60_000,
  maxRetries: 3,
};

/**
 * Google Gemini API Client for AegisQA.
 *
 * Wraps the Google Generative AI SDK with retry logic,
 * structured output parsing, and usage tracking.
 */
export class GeminiClient {
  private readonly genAI: GoogleGenerativeAI;
  private readonly model: GenerativeModel;
  private readonly config: AIEngineConfig;

  /** Cumulative token usage across all requests */
  private totalTokensUsed = 0;
  private requestCount = 0;

  constructor(configOverrides: Partial<AIEngineConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...configOverrides };

    if (!this.config.apiKey) {
      const envKey = process.env.GEMINI_API_KEY;
      if (!envKey) {
        throw new Error(
          'Gemini API key is required. Set GEMINI_API_KEY environment variable or pass apiKey in config.'
        );
      }
      this.config.apiKey = envKey;
    }

    this.genAI = new GoogleGenerativeAI(this.config.apiKey);
    this.model = this.genAI.getGenerativeModel({
      model: this.config.model,
    });
  }

  /**
   * Generate text content from a prompt.
   *
   * @param prompt User prompt
   * @param systemInstruction Optional system instruction
   * @returns Generated text
   */
  async generateContent(
    prompt: string,
    systemInstruction?: string
  ): Promise<string> {
    const generationConfig: GenerationConfig = {
      maxOutputTokens: this.config.maxOutputTokens,
      temperature: this.config.temperature,
      topP: this.config.topP,
    };

    const model = systemInstruction
      ? this.genAI.getGenerativeModel({
          model: this.config.model,
          systemInstruction,
          generationConfig,
        })
      : this.genAI.getGenerativeModel({
          model: this.config.model,
          generationConfig,
        });

    const result = await this.executeWithRetry(async () => {
      return model.generateContent(prompt);
    });

    this.trackUsage(result);

    const text = result.response.text();
    if (!text || text.trim().length === 0) {
      throw new Error('Gemini returned empty response');
    }

    return text;
  }

  /**
   * Generate structured JSON content from a prompt.
   * Automatically parses the response and validates JSON structure.
   *
   * @param prompt User prompt requesting JSON output
   * @param systemInstruction Optional system instruction
   * @returns Parsed JSON object
   */
  async generateJSON<T>(
    prompt: string,
    systemInstruction?: string
  ): Promise<T> {
    const text = await this.generateContent(prompt, systemInstruction);

    // Extract JSON from response (handle markdown code blocks)
    const jsonText = this.extractJSON(text);

    try {
      return JSON.parse(jsonText) as T;
    } catch (error) {
      throw new Error(
        `Failed to parse Gemini response as JSON.\n` +
        `Parse error: ${(error as Error).message}\n` +
        `Raw response (first 500 chars): ${text.substring(0, 500)}`
      );
    }
  }

  /**
   * Get usage statistics.
   */
  getUsageStats(): { totalTokens: number; requestCount: number } {
    return {
      totalTokens: this.totalTokensUsed,
      requestCount: this.requestCount,
    };
  }

  /**
   * Get the configured model name.
   */
  getModelName(): string {
    return this.config.model;
  }

  // ── Private Methods ─────────────────────────────────────

  /**
   * Execute a function with retry and exponential backoff.
   */
  private async executeWithRetry<T>(
    fn: () => Promise<T>,
    attempt = 1
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= this.config.maxRetries) {
        throw new Error(
          `Gemini API call failed after ${this.config.maxRetries} attempts: ${(error as Error).message}`
        );
      }

      const isRetryable = this.isRetryableError(error);
      if (!isRetryable) {
        throw error;
      }

      // Exponential backoff: 1s, 2s, 4s, 8s...
      const delay = Math.min(1000 * Math.pow(2, attempt - 1), 10_000);
      console.warn(
        `[AI] Retry ${attempt}/${this.config.maxRetries} after ${delay}ms: ${(error as Error).message}`
      );

      await this.sleep(delay);
      return this.executeWithRetry(fn, attempt + 1);
    }
  }

  /**
   * Check if an error is retryable.
   */
  private isRetryableError(error: unknown): boolean {
    const message = (error as Error).message?.toLowerCase() || '';
    return (
      message.includes('429') ||
      message.includes('rate limit') ||
      message.includes('quota') ||
      message.includes('500') ||
      message.includes('503') ||
      message.includes('timeout') ||
      message.includes('econnreset') ||
      message.includes('network')
    );
  }

  /**
   * Extract JSON from a response that might contain markdown code blocks.
   */
  private extractJSON(text: string): string {
    // Try to find JSON in code blocks
    const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (codeBlockMatch) {
      return codeBlockMatch[1].trim();
    }

    // Try to find raw JSON (starts with { or [)
    const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (jsonMatch) {
      return jsonMatch[1].trim();
    }

    // Return as-is and let JSON.parse handle it
    return text.trim();
  }

  /**
   * Track token usage from a response.
   */
  private trackUsage(result: GenerateContentResult): void {
    this.requestCount++;
    const usage = result.response.usageMetadata;
    if (usage) {
      this.totalTokensUsed += (usage.totalTokenCount || 0);
    }
  }

  /**
   * Sleep for a given duration.
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
