import { describe, it, expect } from 'vitest';
import { formatReport } from '../../src/formatters/index.js';
import {
  PackageManager,
  ValidationSeverity,
  type AnalysisReport,
} from '../../src/types/index.js';

// Strip ANSI escape codes for assertion matching
function stripAnsi(str: string): string {
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

function createMockReport(overrides?: Partial<AnalysisReport>): AnalysisReport {
  return {
    projectPath: '/test',
    packageManager: PackageManager.NPM,
    totalDependencies: 3,
    dependencies: [],
    issues: [],
    score: { score: 100, maxScore: 100, deductions: [] },
    timestamp: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('formatReport', () => {
  it('should format console output with no issues', () => {
    const output = formatReport(createMockReport(), 'console');
    const plain = stripAnsi(output);
    expect(plain).toContain('Dependency Validator Report');
    expect(plain).toContain('Dependencies analyzed');
    expect(plain).toContain('100/100');
    expect(plain).toContain('PASS');
  });

  it('should format console output with issues', () => {
    const report = createMockReport({
      issues: [
        {
          package: 'bad-pkg',
          version: '1.0.0',
          severity: ValidationSeverity.ERROR,
          rule: 'non-existent-package',
          message: '"bad-pkg" was not found on the npm registry.',
        },
        {
          package: 'git-lib',
          version: '1.0.0',
          severity: ValidationSeverity.WARNING,
          rule: 'git-dependency',
          message: '"git-lib" is installed from a git repository.',
        },
      ],
      score: {
        score: 85,
        maxScore: 100,
        deductions: [
          { rule: 'non-existent-package', points: 10, count: 1 },
          { rule: 'git-dependency', points: 5, count: 1 },
        ],
      },
    });

    const output = formatReport(report, 'console');
    const plain = stripAnsi(output);
    expect(plain).toContain('ERROR');
    expect(plain).toContain('WARN');
    expect(plain).toContain('85/100');
  });

  it('should show FAIL for low scores', () => {
    const report = createMockReport({
      score: { score: 50, maxScore: 100, deductions: [] },
    });
    const output = formatReport(report, 'console');
    const plain = stripAnsi(output);
    expect(plain).toContain('FAIL');
  });

  it('should format JSON output', () => {
    const report = createMockReport();
    const output = formatReport(report, 'json');
    const parsed = JSON.parse(output);
    expect(parsed.projectPath).toBe('/test');
    expect(parsed.score.score).toBe(100);
  });
});
