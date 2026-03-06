export enum PackageManager {
  NPM = 'npm',
  YARN = 'yarn',
  PNPM = 'pnpm',
  UNKNOWN = 'unknown',
}

export enum DependencySource {
  REGISTRY = 'registry',
  GIT = 'git',
  FILE = 'file',
  LINK = 'link',
  CUSTOM_REGISTRY = 'custom-registry',
  UNKNOWN = 'unknown',
}

export enum ValidationSeverity {
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
}

export interface NormalizedDependency {
  name: string;
  version: string;
  source: DependencySource;
  resolvedUrl?: string;
  isDev: boolean;
}

export interface ValidationIssue {
  package: string;
  version: string;
  severity: ValidationSeverity;
  rule: string;
  message: string;
}

export interface ScoreReport {
  score: number;
  maxScore: number;
  deductions: Array<{
    rule: string;
    points: number;
    count: number;
  }>;
}

export interface AnalysisReport {
  projectPath: string;
  packageManager: PackageManager;
  totalDependencies: number;
  dependencies: NormalizedDependency[];
  issues: ValidationIssue[];
  score: ScoreReport;
  timestamp: string;
}

export interface AnalyzerConfig {
  registryUrl: string;
  timeout: number;
  concurrency: number;
  retries: number;
  includeDevDependencies: boolean;
}

export interface CliOptions {
  path: string;
  ci: boolean;
  strict: boolean;
  minScore: number;
  json: boolean;
  verbose: boolean;
}
