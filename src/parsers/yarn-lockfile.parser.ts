import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { readFileContent } from '../utils/fs.js';
import { DependencySource, type NormalizedDependency } from '../types/index.js';

const require = createRequire(import.meta.url);
const yarnLockfile = require('@yarnpkg/lockfile') as { parse: (content: string) => { type: string; object: Record<string, { version: string; resolved?: string }> } };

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

function extractPackageName(key: string): string {
  // Yarn lockfile keys look like: "express@^4.18.0" or "@scope/pkg@^1.0.0"
  const atIndex = key.lastIndexOf('@');
  if (atIndex <= 0) return key;
  return key.substring(0, atIndex);
}

export async function parseYarnLockfile(
  projectPath: string,
): Promise<NormalizedDependency[]> {
  const filePath = resolve(projectPath, 'yarn.lock');
  const content = await readFileContent(filePath);
  const result = yarnLockfile.parse(content);

  if (result.type !== 'success') {
    throw new Error('Failed to parse yarn.lock');
  }

  const dependencies: NormalizedDependency[] = [];
  const seen = new Set<string>();

  for (const [key, info] of Object.entries(result.object)) {
    const entry = info as { version: string; resolved?: string };
    const name = extractPackageName(key);

    // Deduplicate — yarn.lock can have multiple keys for the same package
    const dedupeKey = `${name}@${entry.version}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    dependencies.push({
      name,
      version: entry.version,
      source: classifyResolvedUrl(entry.resolved),
      resolvedUrl: entry.resolved,
      isDev: false, // yarn.lock v1 doesn't distinguish dev deps
    });
  }

  return dependencies;
}
