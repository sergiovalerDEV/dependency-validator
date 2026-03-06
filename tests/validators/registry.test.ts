import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { validateRegistry } from '../../src/validators/registry.validator.js';
import { DependencySource, ValidationSeverity, type AnalyzerConfig, type NormalizedDependency } from '../../src/types/index.js';

const mockConfig: AnalyzerConfig = {
  registryUrl: 'https://registry.npmjs.org',
  timeout: 5000,
  concurrency: 10,
  retries: 0,
  includeDevDependencies: true,
};

describe('validateRegistry', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should return no issues for existing packages and versions', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'express',
          versions: { '4.18.2': {} },
        }),
        { status: 200 },
      ),
    );

    const deps: NormalizedDependency[] = [
      { name: 'express', version: '4.18.2', source: DependencySource.REGISTRY, isDev: false },
    ];

    const issues = await validateRegistry(deps, mockConfig);
    expect(issues).toHaveLength(0);
  });

  it('should flag non-existent packages', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('Not Found', { status: 404 }),
    );

    const deps: NormalizedDependency[] = [
      { name: 'nonexistent-pkg-xyz', version: '1.0.0', source: DependencySource.REGISTRY, isDev: false },
    ];

    const issues = await validateRegistry(deps, mockConfig);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('non-existent-package');
    expect(issues[0].severity).toBe(ValidationSeverity.ERROR);
  });

  it('should flag non-existent versions', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'express',
          versions: { '4.18.2': {} },
        }),
        { status: 200 },
      ),
    );

    const deps: NormalizedDependency[] = [
      { name: 'express', version: '99.99.99', source: DependencySource.REGISTRY, isDev: false },
    ];

    const issues = await validateRegistry(deps, mockConfig);
    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe('non-existent-version');
  });

  it('should skip non-registry dependencies', async () => {
    const deps: NormalizedDependency[] = [
      { name: 'git-lib', version: '1.0.0', source: DependencySource.GIT, isDev: false },
      { name: 'local-lib', version: '1.0.0', source: DependencySource.FILE, isDev: false },
    ];

    const issues = await validateRegistry(deps, mockConfig);
    expect(issues).toHaveLength(0);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('should deduplicate packument fetches', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'express',
          versions: { '4.18.2': {} },
        }),
        { status: 200 },
      ),
    );

    const deps: NormalizedDependency[] = [
      { name: 'express', version: '4.18.2', source: DependencySource.REGISTRY, isDev: false },
      { name: 'express', version: '4.18.2', source: DependencySource.REGISTRY, isDev: true },
    ];

    await validateRegistry(deps, mockConfig);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
