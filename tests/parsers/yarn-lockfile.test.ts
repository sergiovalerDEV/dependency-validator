import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { parseYarnLockfile } from '../../src/parsers/yarn-lockfile.parser.js';
import { DependencySource } from '../../src/types/index.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('parseYarnLockfile', () => {
  it('should parse a simple yarn.lock', async () => {
    const deps = await parseYarnLockfile(resolve(fixturesDir, 'yarn-project'));
    expect(deps).toHaveLength(3);
  });

  it('should correctly identify registry sources', async () => {
    const deps = await parseYarnLockfile(resolve(fixturesDir, 'yarn-project'));
    const express = deps.find((d) => d.name === 'express');
    expect(express).toBeDefined();
    expect(express!.source).toBe(DependencySource.REGISTRY);
    expect(express!.version).toBe('4.18.2');
  });

  it('should handle scoped packages', async () => {
    const deps = await parseYarnLockfile(resolve(fixturesDir, 'yarn-project'));
    // All deps should have proper names
    for (const dep of deps) {
      expect(dep.name).not.toContain('@^');
      expect(dep.name).not.toContain('@~');
    }
  });
});
// 