import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { parsePackageJson, classifySource } from '../../src/parsers/package-json.parser.js';
import { DependencySource } from '../../src/types/index.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('classifySource', () => {
  it('should classify registry specifiers', () => {
    expect(classifySource('^4.18.0')).toBe(DependencySource.REGISTRY);
    expect(classifySource('4.17.21')).toBe(DependencySource.REGISTRY);
    expect(classifySource('~1.0.0')).toBe(DependencySource.REGISTRY);
    expect(classifySource('*')).toBe(DependencySource.REGISTRY);
  });

  it('should classify git specifiers', () => {
    expect(classifySource('git+https://github.com/user/repo.git')).toBe(DependencySource.GIT);
    expect(classifySource('github:user/repo')).toBe(DependencySource.GIT);
    expect(classifySource('bitbucket:user/repo')).toBe(DependencySource.GIT);
    expect(classifySource('gitlab:user/repo')).toBe(DependencySource.GIT);
  });

  it('should classify file specifiers', () => {
    expect(classifySource('file:../local-utils')).toBe(DependencySource.FILE);
  });

  it('should classify link specifiers', () => {
    expect(classifySource('link:../local-utils')).toBe(DependencySource.LINK);
  });

  it('should classify custom registry URLs', () => {
    expect(
      classifySource('https://internal-registry.example.com/pkg/-/pkg-1.0.0.tgz'),
    ).toBe(DependencySource.CUSTOM_REGISTRY);
  });
});

describe('parsePackageJson', () => {
  it('should parse a simple package.json', async () => {
    const deps = await parsePackageJson(resolve(fixturesDir, 'simple-project'));
    expect(deps).toHaveLength(3);
    expect(deps.filter((d) => !d.isDev)).toHaveLength(2);
    expect(deps.filter((d) => d.isDev)).toHaveLength(1);
  });

  it('should identify express as registry dependency', async () => {
    const deps = await parsePackageJson(resolve(fixturesDir, 'simple-project'));
    const express = deps.find((d) => d.name === 'express');
    expect(express).toBeDefined();
    expect(express!.source).toBe(DependencySource.REGISTRY);
    expect(express!.version).toBe('^4.18.0');
    expect(express!.isDev).toBe(false);
  });

  it('should classify suspicious dependencies', async () => {
    const deps = await parsePackageJson(resolve(fixturesDir, 'suspicious-project'));
    const gitDep = deps.find((d) => d.name === 'my-private-lib');
    expect(gitDep!.source).toBe(DependencySource.GIT);

    const fileDep = deps.find((d) => d.name === 'local-utils');
    expect(fileDep!.source).toBe(DependencySource.FILE);

    const customDep = deps.find((d) => d.name === 'internal-pkg');
    expect(customDep!.source).toBe(DependencySource.CUSTOM_REGISTRY);
  });
});
