import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { resolve } from 'node:path';
import { analyze } from '../../src/core/analyzer.js';
import { PackageManager } from '../../src/types/index.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('analyze', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should analyze a simple npm project', async () => {
    // Mock registry responses for all packages
    vi.mocked(fetch).mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('express')) {
        return new Response(
          JSON.stringify({ name: 'express', versions: { '4.18.2': {} } }),
          { status: 200 },
        );
      }
      if (urlStr.includes('lodash')) {
        return new Response(
          JSON.stringify({ name: 'lodash', versions: { '4.17.21': {} } }),
          { status: 200 },
        );
      }
      if (urlStr.includes('typescript')) {
        return new Response(
          JSON.stringify({ name: 'typescript', versions: { '5.3.3': {} } }),
          { status: 200 },
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    const report = await analyze(resolve(fixturesDir, 'simple-project'));
    expect(report.packageManager).toBe(PackageManager.NPM);
    expect(report.totalDependencies).toBe(3);
    expect(report.issues).toHaveLength(0);
    expect(report.score.score).toBe(100);
  });

  it('should detect suspicious dependencies', async () => {
    vi.mocked(fetch).mockImplementation(async (url) => {
      const urlStr = String(url);
      if (urlStr.includes('express')) {
        return new Response(
          JSON.stringify({ name: 'express', versions: { '4.18.2': {} } }),
          { status: 200 },
        );
      }
      if (urlStr.includes('typescript')) {
        return new Response(
          JSON.stringify({ name: 'typescript', versions: { '5.3.3': {} } }),
          { status: 200 },
        );
      }
      return new Response('Not Found', { status: 404 });
    });

    const report = await analyze(resolve(fixturesDir, 'suspicious-project'));
    expect(report.issues.length).toBeGreaterThan(0);

    const gitIssues = report.issues.filter((i) => i.rule === 'git-dependency');
    expect(gitIssues.length).toBeGreaterThan(0);

    const fileIssues = report.issues.filter((i) => i.rule === 'file-dependency');
    expect(fileIssues.length).toBeGreaterThan(0);

    expect(report.score.score).toBeLessThan(100);
  });

  it('should throw for missing package.json', async () => {
    await expect(
      analyze(resolve(fixturesDir, 'nonexistent-project')),
    ).rejects.toThrow('No package.json found');
  });

  it('should exclude dev dependencies when configured', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({ name: 'pkg', versions: { '4.18.2': {}, '4.17.21': {} } }),
        { status: 200 },
      ),
    );

    const report = await analyze(resolve(fixturesDir, 'simple-project'), {
      includeDevDependencies: false,
    });
    // Should not include typescript (dev dependency)
    expect(report.dependencies.every((d) => !d.isDev)).toBe(true);
  });
});
