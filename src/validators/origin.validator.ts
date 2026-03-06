import {
  DependencySource,
  ValidationSeverity,
  type NormalizedDependency,
  type ValidationIssue,
} from '../types/index.js';

export function validateOrigins(
  dependencies: NormalizedDependency[],
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const dep of dependencies) {
    switch (dep.source) {
      case DependencySource.GIT:
        issues.push({
          package: dep.name,
          version: dep.version,
          severity: ValidationSeverity.WARNING,
          rule: 'git-dependency',
          message: `"${dep.name}" is installed from a git repository. Git dependencies bypass registry integrity checks.`,
        });
        break;
      case DependencySource.FILE:
      case DependencySource.LINK:
        issues.push({
          package: dep.name,
          version: dep.version,
          severity: ValidationSeverity.WARNING,
          rule: 'file-dependency',
          message: `"${dep.name}" is installed from a local file path. This dependency is not portable and cannot be verified.`,
        });
        break;
      case DependencySource.CUSTOM_REGISTRY:
        issues.push({
          package: dep.name,
          version: dep.version,
          severity: ValidationSeverity.WARNING,
          rule: 'custom-registry',
          message: `"${dep.name}" is resolved from a custom registry${dep.resolvedUrl ? ` (${new URL(dep.resolvedUrl).hostname})` : ''}. Verify this registry is trusted.`,
        });
        break;
    }
  }

  return issues;
}
