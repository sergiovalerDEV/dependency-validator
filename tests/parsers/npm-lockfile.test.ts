import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { parseNpmLockfile } from '../../src/parsers/npm-lockfile.parser.js';
import { DependencySource } from '../../src/types/index.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('parseNpmLockfile', () => {
  it('should parse a simple package-lock.json', async () => {
    const deps = await parseNpmLockfile(resolve(fixturesDir, 'simple-project'));
    expect(deps).toHaveLength(3);
  });

  it('should correctly identify registry sources', async () => {
    const deps = await parseNpmLockfile(resolve(fixturesDir, 'simple-project'));
    const express = deps.find((d) => d.name === 'express');
    expect(express).toBeDefined();
    expect(express!.source).toBe(DependencySource.REGISTRY);
    expect(express!.version).toBe('4.18.2');
  });

  it('should identify dev dependencies', async () => {
    const deps = await parseNpmLockfile(resolve(fixturesDir, 'simple-project'));
    const ts = deps.find((d) => d.name === 'typescript');
    expect(ts).toBeDefined();
    expect(ts!.isDev).toBe(true);
  });

  it('should detect suspicious sources', async () => {
    const deps = await parseNpmLockfile(resolve(fixturesDir, 'suspicious-project'));
    const gitDep = deps.find((d) => d.name === 'my-private-lib');
    expect(gitDep).toBeDefined();
    expect(gitDep!.source).toBe(DependencySource.GIT);

    const fileDep = deps.find((d) => d.name === 'local-utils');
    expect(fileDep).toBeDefined();
    expect(fileDep!.source).toBe(DependencySource.FILE);

    const customDep = deps.find((d) => d.name === 'internal-pkg');
    expect(customDep).toBeDefined();
    expect(customDep!.source).toBe(DependencySource.CUSTOM_REGISTRY);
  });
});
