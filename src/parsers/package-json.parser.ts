import { resolve } from 'node:path';
import { readFileContent } from '../utils/fs.js';
import { DependencySource, type NormalizedDependency } from '../types/index.js';

export function classifySource(specifier: string): DependencySource {
  if (
    specifier.startsWith('git+') ||
    specifier.startsWith('git://') ||
    specifier.startsWith('github:') ||
    specifier.startsWith('bitbucket:') ||
    specifier.startsWith('gitlab:') ||
    /^https?:\/\/github\.com\//.test(specifier) ||
    /\.git(#.*)?$/.test(specifier)
  ) {
    return DependencySource.GIT;
  }
  if (
    specifier.startsWith('file:') ||
    specifier.startsWith('link:')
  ) {
    return specifier.startsWith('link:')
      ? DependencySource.LINK
      : DependencySource.FILE;
  }
  if (
    specifier.startsWith('http://') ||
    specifier.startsWith('https://')
  ) {
    if (
      !specifier.includes('registry.npmjs.org') &&
      !specifier.includes('registry.yarnpkg.com')
    ) {
      return DependencySource.CUSTOM_REGISTRY;
    }
  }
  return DependencySource.REGISTRY;
}

export async function parsePackageJson(
  projectPath: string,
): Promise<NormalizedDependency[]> {
  const filePath = resolve(projectPath, 'package.json');
  const content = await readFileContent(filePath);
  const pkg = JSON.parse(content);

  const dependencies: NormalizedDependency[] = [];

  const deps = pkg.dependencies ?? {};
  for (const [name, specifier] of Object.entries(deps)) {
    const version = specifier as string;
    dependencies.push({
      name,
      version,
      source: classifySource(version),
      isDev: false,
    });
  }

  const devDeps = pkg.devDependencies ?? {};
  for (const [name, specifier] of Object.entries(devDeps)) {
    const version = specifier as string;
    dependencies.push({
      name,
      version,
      source: classifySource(version),
      isDev: true,
    });
  }

  return dependencies;
}
