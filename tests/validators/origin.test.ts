import { describe, it, expect } from 'vitest';
import { validateOrigins } from '../../src/validators/origin.validator.js';
import { DependencySource, ValidationSeverity, type NormalizedDependency } from '../../src/types/index.js';

describe('validateOrigins', () => {
  it('should return no issues for registry dependencies', () => {
    const deps: NormalizedDependency[] = [
      { name: 'express', version: '4.18.2', source: DependencySource.REGISTRY, isDev: false },
      { name: 'lodash', version: '4.17.21', source: DependencySource.REGISTRY, isDev: false },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(0);
  });

  it('should flag git dependencies', () => {
    const deps: NormalizedDependency[] = [
      { name: 'my-lib', version: '1.0.0', source: DependencySource.GIT, isDev: false },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('git-dependency');
    expect(issues[0].severity).toBe(ValidationSeverity.WARNING);
  });

  it('should flag file dependencies', () => {
    const deps: NormalizedDependency[] = [
      { name: 'local-lib', version: '1.0.0', source: DependencySource.FILE, isDev: false },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('file-dependency');
    expect(issues[0].severity).toBe(ValidationSeverity.WARNING);
  });

  it('should flag link dependencies', () => {
    const deps: NormalizedDependency[] = [
      { name: 'linked-lib', version: '1.0.0', source: DependencySource.LINK, isDev: false },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('file-dependency');
  });

  it('should flag custom registry dependencies', () => {
    const deps: NormalizedDependency[] = [
      {
        name: 'internal-pkg',
        version: '1.0.0',
        source: DependencySource.CUSTOM_REGISTRY,
        resolvedUrl: 'https://internal-registry.example.com/internal-pkg-1.0.0.tgz',
        isDev: false,
      },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('custom-registry');
    expect(issues[0].severity).toBe(ValidationSeverity.WARNING);
  });

  it('should flag multiple issues for mixed dependencies', () => {
    const deps: NormalizedDependency[] = [
      { name: 'express', version: '4.18.2', source: DependencySource.REGISTRY, isDev: false },
      { name: 'git-lib', version: '1.0.0', source: DependencySource.GIT, isDev: false },
      { name: 'local-lib', version: '1.0.0', source: DependencySource.FILE, isDev: false },
      { name: 'custom-lib', version: '1.0.0', source: DependencySource.CUSTOM_REGISTRY, resolvedUrl: 'https://example.com/pkg.tgz', isDev: false },
    ];
    const issues = validateOrigins(deps);
    expect(issues).toHaveLength(3);
  });
});
