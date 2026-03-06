import { resolve } from 'node:path';
import type { AnalyzerConfig, AnalysisReport } from '../types/index.js';
import { PackageManager } from '../types/index.js';
import { fileExists } from '../utils/fs.js';
import { logger } from '../utils/logger.js';
import { createDefaultConfig } from './config.js';
import { detectPackageManager, parsePackageJson, parseLockfile } from '../parsers/index.js';
import { validateAll } from '../validators/index.js';
import { calculateScore } from '../scoring/index.js';

export async function analyze(
  projectPath: string,
  configOverrides?: Partial<AnalyzerConfig>,
): Promise<AnalysisReport> {
  const absolutePath = resolve(projectPath);
  const config = createDefaultConfig(configOverrides);

  // Verify package.json exists
  const pkgJsonPath = resolve(absolutePath, 'package.json');
  if (!(await fileExists(pkgJsonPath))) {
    throw new Error(`No package.json found at ${absolutePath}`);
  }

  logger.debug(`Analyzing project at ${absolutePath}`);

  // Detect package manager
  const { packageManager, hasLockfile } = await detectPackageManager(absolutePath);
  logger.debug(`Detected package manager: ${packageManager} (lockfile: ${hasLockfile})`);

  // Parse package.json
  const packageJsonDeps = await parsePackageJson(absolutePath);
  logger.debug(`Found ${packageJsonDeps.length} dependencies in package.json`);

  // Parse lockfile if available
  let dependencies = packageJsonDeps;
  if (hasLockfile && packageManager !== PackageManager.UNKNOWN) {
    try {
      const lockfileDeps = await parseLockfile(absolutePath, packageManager);
      if (lockfileDeps.length > 0) {
        dependencies = lockfileDeps;
        logger.debug(`Found ${lockfileDeps.length} dependencies in lockfile`);
      }
    } catch (error) {
      logger.warn(
        `Failed to parse lockfile: ${error instanceof Error ? error.message : String(error)}. Falling back to package.json.`,
      );
    }
  }

  // Filter dev dependencies if configured
  if (!config.includeDevDependencies) {
    dependencies = dependencies.filter((d) => !d.isDev);
  }

  // Validate
  const issues = await validateAll(dependencies, config);
  logger.debug(`Found ${issues.length} issues`);

  // Score
  const score = calculateScore(issues);
  logger.debug(`Score: ${score.score}/${score.maxScore}`);

  return {
    projectPath: absolutePath,
    packageManager,
    totalDependencies: dependencies.length,
    dependencies,
    issues,
    score,
    timestamp: new Date().toISOString(),
  };
}
