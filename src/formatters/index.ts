import type { AnalysisReport } from '../types/index.js';
import { formatConsole } from './console.formatter.js';
import { formatJson } from './json.formatter.js';

export type FormatType = 'console' | 'json';

export function formatReport(
  report: AnalysisReport,
  format: FormatType = 'console',
): string {
  switch (format) {
    case 'json':
      return formatJson(report);
    case 'console':
    default:
      return formatConsole(report);
  }
}

export { formatConsole } from './console.formatter.js';
export { formatJson } from './json.formatter.js';
