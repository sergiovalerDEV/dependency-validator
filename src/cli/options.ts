import { Command } from 'commander';
import { DEFAULTS } from '../utils/constants.js';

export function createProgram(): Command {
  const program = new Command();

  program
    .name('dependency-validator')
    .description(
      'Analyze dependency hygiene and supply chain security for npm projects',
    )
    .version('1.0.0')
    .argument('[path]', 'Path to the project to analyze', '.')
    .option('--ci', 'Enable CI mode (non-zero exit on failure)', false)
    .option('--strict', 'Exit with error on any warning', false)
    .option(
      '--min-score <number>',
      'Minimum acceptable score (used with --ci)',
      String(DEFAULTS.MIN_SCORE),
    )
    .option('--json', 'Output results as JSON', false)
    .option('--verbose', 'Enable verbose logging', false);

  return program;
}
