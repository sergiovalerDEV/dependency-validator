import type { AnalyzerConfig, NormalizedDependency, ValidationIssue } from '../types/index.js';
import { validateOrigins } from './origin.validator.js';
import { validateRegistry } from './registry.validator.js';

export async function validateAll(
  dependencies: NormalizedDependency[],
  config: AnalyzerConfig,
): Promise<ValidationIssue[]> {
  const originIssues = validateOrigins(dependencies);
  const registryIssues = await validateRegistry(dependencies, config);
  return [...originIssues, ...registryIssues];
}

export { validateOrigins } from './origin.validator.js';
export { validateRegistry } from './registry.validator.js';
