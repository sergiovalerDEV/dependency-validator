import {
  DependencySource,
  ValidationSeverity,
  type AnalyzerConfig,
  type NormalizedDependency,
  type ValidationIssue,
} from '../types/index.js';
import { fetchPackument, createConcurrencyLimiter } from '../utils/http.js';
import { logger } from '../utils/logger.js';

export async function validateRegistry(
  dependencies: NormalizedDependency[],
  config: AnalyzerConfig,
): Promise<ValidationIssue[]> {
  const issues: ValidationIssue[] = [];
  const limiter = createConcurrencyLimiter(config.concurrency);

  // Only check registry dependencies
  const registryDeps = dependencies.filter(
    (d) => d.source === DependencySource.REGISTRY,
  );

  // Deduplicate by package name — we only need to fetch each packument once
  const uniquePackages = new Map<string, NormalizedDependency[]>();
  for (const dep of registryDeps) {
    const existing = uniquePackages.get(dep.name) ?? [];
    existing.push(dep);
    uniquePackages.set(dep.name, existing);
  }

  const tasks = Array.from(uniquePackages.entries()).map(
    ([name, deps]) =>
      limiter(async () => {
        try {
          logger.debug(`Checking ${name} on registry...`);
          const packument = await fetchPackument(name, config.registryUrl, {
            timeout: config.timeout,
            retries: config.retries,
          });

          if (!packument) {
            for (const dep of deps) {
              issues.push({
                package: dep.name,
                version: dep.version,
                severity: ValidationSeverity.ERROR,
                rule: 'non-existent-package',
                message: `"${dep.name}" was not found on the npm registry. This package may have been unpublished or the name may be incorrect.`,
              });
            }
            return;
          }

          const versions = packument.versions as Record<string, unknown> | undefined;
          if (versions) {
            for (const dep of deps) {
              // Clean the version specifier to get the exact version
              const cleanVersion = dep.version.replace(/^[~^>=<]+/, '');
              // Only check exact versions (from lockfiles)
              if (cleanVersion.match(/^\d+\.\d+\.\d+/) && !versions[cleanVersion]) {
                issues.push({
                  package: dep.name,
                  version: dep.version,
                  severity: ValidationSeverity.ERROR,
                  rule: 'non-existent-version',
                  message: `"${dep.name}@${cleanVersion}" version was not found on the npm registry.`,
                });
              }
            }
          }
        } catch (error) {
          logger.debug(
            `Failed to check ${name}: ${error instanceof Error ? error.message : String(error)}`,
          );
        }
      }),
  );

  await Promise.all(tasks);
  return issues;
}
