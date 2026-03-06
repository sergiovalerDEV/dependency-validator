import type { AnalyzerConfig } from '../types/index.js';
import { NPM_REGISTRY_URL, DEFAULTS } from '../utils/constants.js';

export function createDefaultConfig(
  overrides?: Partial<AnalyzerConfig>,
): AnalyzerConfig {
  return {
    registryUrl: NPM_REGISTRY_URL,
    timeout: DEFAULTS.TIMEOUT,
    concurrency: DEFAULTS.CONCURRENCY,
    retries: DEFAULTS.RETRIES,
    includeDevDependencies: true,
    ...overrides,
  };
}
