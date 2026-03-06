import { resolve } from 'node:path';
import { createProgram } from './options.js';
import { analyze } from '../core/analyzer.js';
import { formatReport } from '../formatters/index.js';
import { setVerbose, logger } from '../utils/logger.js';
import { EXIT_CODES } from '../utils/constants.js';
import { ValidationSeverity } from '../types/index.js';

export async function run(argv?: string[]): Promise<number> {
  const program = createProgram();
  program.parse(argv ?? process.argv);

  const options = program.opts();
  const projectPath = resolve(program.args[0] ?? '.');

  const ci = options.ci as boolean;
  const strict = options.strict as boolean;
  const minScore = parseInt(options.minScore as string, 10);
  const json = options.json as boolean;
  const verbose = options.verbose as boolean;

  setVerbose(verbose);

  try {
    const report = await analyze(projectPath);
    const format = json ? 'json' : 'console';
    const output = formatReport(report, format);
    console.log(output);

    // Determine exit code
    if (ci || strict) {
      const hasErrors = report.issues.some(
        (i) => i.severity === ValidationSeverity.ERROR,
      );
      const hasWarnings = report.issues.some(
        (i) => i.severity === ValidationSeverity.WARNING,
      );

      if (hasErrors) {
        return EXIT_CODES.CRITICAL_ERRORS;
      }
      if (strict && hasWarnings) {
        return EXIT_CODES.THRESHOLD_FAILED;
      }
      if (ci && report.score.score < minScore) {
        return EXIT_CODES.THRESHOLD_FAILED;
      }
    }

    return EXIT_CODES.OK;
  } catch (error) {
    logger.error(
      error instanceof Error ? error.message : String(error),
    );
    return EXIT_CODES.RUNTIME_ERROR;
  }
}

// Auto-run when executed directly
const isDirectExecution =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  (process.argv[1].endsWith('cli.mjs') ||
    process.argv[1].endsWith('cli.cjs') ||
    process.argv[1].endsWith('cli/index.ts') ||
    process.argv[1].endsWith('dependency-validator.mjs'));

if (isDirectExecution) {
  run().then((code) => {
    process.exit(code);
  });
}
