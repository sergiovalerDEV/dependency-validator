export const NPM_REGISTRY_URL = 'https://registry.npmjs.org';

export const EXIT_CODES = {
  OK: 0,
  THRESHOLD_FAILED: 1,
  CRITICAL_ERRORS: 2,
  RUNTIME_ERROR: 3,
} as const;

export const DEFAULTS = {
  MIN_SCORE: 70,
  TIMEOUT: 10_000,
  CONCURRENCY: 10,
  RETRIES: 2,
} as const;
