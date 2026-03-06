import { resolve } from 'node:path';
import { readFileContent } from '../utils/fs.js';
import { DependencySource, type NormalizedDependency } from '../types/index.js';

function classifyResolvedUrl(resolved?: string): DependencySource {
  if (!resolved) return DependencySource.UNKNOWN;
  if (resolved.startsWith('git+') || resolved.startsWith('git://') || resolved.includes('.git#')) {
    return DependencySource.GIT;
  }
  if (resolved.startsWith('file:')) {
    return DependencySource.FILE;
  }
  if (
    resolved.startsWith('https://registry.npmjs.org') ||
    resolved.startsWith('https://registry.yarnpkg.com')
  ) {
    return DependencySource.REGISTRY;
  }
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return DependencySource.CUSTOM_REGISTRY;
  }
  return DependencySource.UNKNOWN;
}

export async function parseNpmLockfile(
  projectPath: string,
): Promise<NormalizedDependency[]> {
  const filePath = resolve(projectPath, 'package-lock.json');
  const content = await readFileContent(filePath);
  const lockfile = JSON.parse(content);

  const dependencies: NormalizedDependency[] = [];
  const packages = lockfile.packages ?? {};

  for (const [path, info] of Object.entries(packages)) {
    if (path === '') continue; // Skip root entry

    const pkg = info as Record<string, unknown>;
    const name = extractPackageName(path);
    if (!name) continue;

    dependencies.push({
      name,
      version: (pkg.version as string) ?? '',
      source: classifyResolvedUrl(pkg.resolved as string | undefined),
      resolvedUrl: pkg.resolved as string | undefined,
      isDev: (pkg.dev as boolean) === true,
    });
  }

  return dependencies;
}

function extractPackageName(nodePath: string): string | null {
  const match = nodePath.match(/node_modules\/(.+)$/);
  if (!match) return null;
  const parts = match[1];
  // Handle scoped packages and nested node_modules
  const segments = parts.split('node_modules/');
  const lastSegment = segments[segments.length - 1];
  return lastSegment;
}
