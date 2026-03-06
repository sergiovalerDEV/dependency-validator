import pc from 'picocolors';
import type { AnalysisReport } from '../types/index.js';
import { ValidationSeverity } from '../types/index.js';

function severityIcon(severity: ValidationSeverity): string {
  switch (severity) {
    case ValidationSeverity.ERROR:
      return pc.red('ERROR');
    case ValidationSeverity.WARNING:
      return pc.yellow('WARN');
    case ValidationSeverity.INFO:
      return pc.blue('INFO');
  }
}

function scoreColor(score: number): string {
  if (score >= 80) return pc.green(String(score));
  if (score >= 50) return pc.yellow(String(score));
  return pc.red(String(score));
}

export function formatConsole(report: AnalysisReport): string {
  const lines: string[] = [];

  lines.push('');
  lines.push(pc.bold('Dependency Validator Report'));
  lines.push(pc.gray('─'.repeat(50)));
  lines.push(`  Package manager: ${pc.cyan(report.packageManager)}`);
  lines.push(`  Dependencies analyzed: ${pc.cyan(String(report.totalDependencies))}`);
  lines.push(`  Issues found: ${pc.cyan(String(report.issues.length))}`);
  lines.push('');

  if (report.issues.length > 0) {
    // Group by severity
    const errors = report.issues.filter((i) => i.severity === ValidationSeverity.ERROR);
    const warnings = report.issues.filter((i) => i.severity === ValidationSeverity.WARNING);
    const infos = report.issues.filter((i) => i.severity === ValidationSeverity.INFO);

    for (const group of [errors, warnings, infos]) {
      for (const issue of group) {
        lines.push(`  ${severityIcon(issue.severity)}  ${issue.message}`);
      }
    }
    lines.push('');
  }

  // Score section
  lines.push(pc.gray('─'.repeat(50)));
  lines.push(
    `  Security Score: ${scoreColor(report.score.score)}/${report.score.maxScore}`,
  );

  if (report.score.deductions.length > 0) {
    lines.push('');
    for (const deduction of report.score.deductions) {
      lines.push(
        `    ${pc.gray('•')} -${deduction.points} pts: ${deduction.rule} (${deduction.count} occurrence${deduction.count > 1 ? 's' : ''})`,
      );
    }
  }

  lines.push('');
  const passed = report.score.score >= 70;
  if (passed) {
    lines.push(`  ${pc.green('PASS')}  Dependency hygiene check passed.`);
  } else {
    lines.push(`  ${pc.red('FAIL')}  Dependency hygiene check failed.`);
  }
  lines.push('');

  return lines.join('\n');
}
