import type { AnalysisReport } from '../types/index.js';

export function formatJson(report: AnalysisReport): string {
  return JSON.stringify(report, null, 2);
}
