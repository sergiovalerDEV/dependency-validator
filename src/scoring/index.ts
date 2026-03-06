import type { ValidationIssue, ScoreReport } from '../types/index.js';
import { SCORING_RULES } from './rules.js';

export function calculateScore(issues: ValidationIssue[]): ScoreReport {
  const maxScore = 100;
  const deductionMap = new Map<string, { points: number; count: number }>();

  for (const issue of issues) {
    const rule = SCORING_RULES[issue.rule];
    if (!rule) continue;

    const existing = deductionMap.get(issue.rule);
    if (existing) {
      existing.points += rule.deduction;
      existing.count += 1;
    } else {
      deductionMap.set(issue.rule, { points: rule.deduction, count: 1 });
    }
  }

  const deductions = Array.from(deductionMap.entries()).map(
    ([rule, { points, count }]) => ({ rule, points, count }),
  );

  const totalDeduction = deductions.reduce((sum, d) => sum + d.points, 0);
  const score = Math.max(0, maxScore - totalDeduction);

  return { score, maxScore, deductions };
}

export { SCORING_RULES } from './rules.js';
