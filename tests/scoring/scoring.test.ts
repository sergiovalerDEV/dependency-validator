import { describe, it, expect } from 'vitest';
import { calculateScore } from '../../src/scoring/index.js';
import { ValidationSeverity, type ValidationIssue } from '../../src/types/index.js';

describe('calculateScore', () => {
  it('should return 100 for no issues', () => {
    const result = calculateScore([]);
    expect(result.score).toBe(100);
    expect(result.maxScore).toBe(100);
    expect(result.deductions).toHaveLength(0);
  });

  it('should deduct 10 for non-existent package', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'nonexistent',
        version: '1.0.0',
        severity: ValidationSeverity.ERROR,
        rule: 'non-existent-package',
        message: 'Not found',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(90);
  });

  it('should deduct 5 for git dependency', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'my-lib',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'git-dependency',
        message: 'Git dependency',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(95);
  });

  it('should deduct 5 for file dependency', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'local-lib',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'file-dependency',
        message: 'File dependency',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(95);
  });

  it('should deduct 3 for custom registry', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'internal-pkg',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'custom-registry',
        message: 'Custom registry',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(97);
  });

  it('should accumulate deductions from multiple issues', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'nonexistent',
        version: '1.0.0',
        severity: ValidationSeverity.ERROR,
        rule: 'non-existent-package',
        message: 'Not found',
      },
      {
        package: 'git-lib',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'git-dependency',
        message: 'Git dependency',
      },
      {
        package: 'local-lib',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'file-dependency',
        message: 'File dependency',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(80); // 100 - 10 - 5 - 5
  });

  it('should floor score at 0', () => {
    const issues: ValidationIssue[] = Array.from({ length: 15 }, (_, i) => ({
      package: `nonexistent-${i}`,
      version: '1.0.0',
      severity: ValidationSeverity.ERROR,
      rule: 'non-existent-package',
      message: 'Not found',
    }));
    const result = calculateScore(issues);
    expect(result.score).toBe(0);
  });

  it('should group deductions by rule', () => {
    const issues: ValidationIssue[] = [
      {
        package: 'git-lib-1',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'git-dependency',
        message: 'Git dependency',
      },
      {
        package: 'git-lib-2',
        version: '1.0.0',
        severity: ValidationSeverity.WARNING,
        rule: 'git-dependency',
        message: 'Git dependency',
      },
    ];
    const result = calculateScore(issues);
    expect(result.score).toBe(90); // 100 - 5 - 5
    expect(result.deductions).toHaveLength(1);
    expect(result.deductions[0].count).toBe(2);
    expect(result.deductions[0].points).toBe(10);
  });
});
