export { analyze } from './core/analyzer.js';
export { createDefaultConfig } from './core/config.js';
export { calculateScore } from './scoring/index.js';
export { SCORING_RULES } from './scoring/rules.js';
export { formatReport } from './formatters/index.js';
export { detectPackageManager, parsePackageJson } from './parsers/index.js';
export { validateOrigins } from './validators/origin.validator.js';
export { validateRegistry } from './validators/registry.validator.js';
export type {
  NormalizedDependency,
  ValidationIssue,
  ScoreReport,
  AnalysisReport,
  AnalyzerConfig,
  CliOptions,
} from './types/index.js';
export {
  PackageManager,
  DependencySource,
  ValidationSeverity,
} from './types/index.js';
