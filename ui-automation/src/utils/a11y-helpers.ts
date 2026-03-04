/**
 * Accessibility (a11y) Test Utilities
 *
 * Provides helper functions for running axe-core accessibility
 * scans with Playwright. Wraps @axe-core/playwright with
 * AegisQA-specific configuration and reporting.
 *
 * ## Installation
 * ```bash
 * npm install -D @axe-core/playwright
 * ```
 *
 * @module a11y-helpers
 */

import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import type { AxeResults, Result } from 'axe-core';

/**
 * WCAG conformance levels to test against.
 */
export type WcagLevel = 'wcag2a' | 'wcag2aa' | 'wcag2aaa' | 'wcag21a' | 'wcag21aa';

/**
 * Accessibility scan configuration.
 */
export interface A11yScanOptions {
  /** WCAG tags to test against (default: ['wcag2a', 'wcag21a']) */
  wcagTags?: WcagLevel[];
  /** CSS selectors to include in scan (default: entire page) */
  include?: string[];
  /** CSS selectors to exclude from scan */
  exclude?: string[];
  /** Specific axe rules to disable */
  disableRules?: string[];
  /** Only report violations of these impact levels */
  impactLevels?: ('critical' | 'serious' | 'moderate' | 'minor')[];
}

/** Default scan options */
const DEFAULT_OPTIONS: Required<A11yScanOptions> = {
  wcagTags: ['wcag2a', 'wcag21a'],
  include: [],
  exclude: [],
  disableRules: [],
  impactLevels: ['critical', 'serious', 'moderate', 'minor'],
};

/**
 * Run an accessibility scan on the current page.
 *
 * @param page Playwright page instance
 * @param options Scan configuration
 * @returns Axe scan results
 */
export async function runA11yScan(
  page: Page,
  options: A11yScanOptions = {}
): Promise<AxeResults> {
  const config = { ...DEFAULT_OPTIONS, ...options };

  let builder = new AxeBuilder({ page })
    .withTags(config.wcagTags);

  if (config.include.length > 0) {
    for (const selector of config.include) {
      builder = builder.include(selector);
    }
  }

  if (config.exclude.length > 0) {
    for (const selector of config.exclude) {
      builder = builder.exclude(selector);
    }
  }

  if (config.disableRules.length > 0) {
    builder = builder.disableRules(config.disableRules);
  }

  return builder.analyze();
}

/**
 * Filter violations by impact level.
 */
export function filterByImpact(
  violations: Result[],
  levels: ('critical' | 'serious' | 'moderate' | 'minor')[]
): Result[] {
  return violations.filter(v => v.impact && levels.includes(v.impact as any));
}

/**
 * Format violations into a human-readable report string.
 */
export function formatViolations(violations: Result[]): string {
  if (violations.length === 0) {
    return 'No accessibility violations found.';
  }

  const lines: string[] = [
    `Found ${violations.length} accessibility violation(s):`,
    '',
  ];

  for (const violation of violations) {
    lines.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`[${(violation.impact || 'unknown').toUpperCase()}] ${violation.id}`);
    lines.push(`  Description: ${violation.description}`);
    lines.push(`  Help: ${violation.help}`);
    lines.push(`  Help URL: ${violation.helpUrl}`);
    lines.push(`  WCAG: ${violation.tags.filter(t => t.startsWith('wcag')).join(', ')}`);
    lines.push(`  Affected nodes (${violation.nodes.length}):`);

    for (const node of violation.nodes.slice(0, 5)) {
      lines.push(`    - ${node.target.join(' > ')}`);
      lines.push(`      ${node.failureSummary?.split('\n')[0] || ''}`);
    }

    if (violation.nodes.length > 5) {
      lines.push(`    ... and ${violation.nodes.length - 5} more`);
    }

    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Get a summary of violations grouped by impact level.
 */
export function getViolationSummary(violations: Result[]): Record<string, number> {
  const summary: Record<string, number> = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };

  for (const violation of violations) {
    const impact = violation.impact || 'minor';
    summary[impact] = (summary[impact] || 0) + 1;
  }

  return summary;
}
