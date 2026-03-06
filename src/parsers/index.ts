import { resolve } from 'node:path';
import { fileExists } from '../utils/fs.js';
import { PackageManager, type NormalizedDependency } from '../types/index.js';
import { parseNpmLockfile } from './npm-lockfile.parser.js';
import { parseYarnLockfile } from './yarn-lockfile.parser.js';

export interface DetectedProject {
  packageManager: PackageManager;
  hasLockfile: boolean;
}

export async function detectPackageManager(
  projectPath: string,
): Promise<DetectedProject> {
  const checks = await Promise.all([
    fileExists(resolve(projectPath, 'package-lock.json')),
    fileExists(resolve(projectPath, 'yarn.lock')),
    fileExists(resolve(projectPath, 'pnpm-lock.yaml')),
  ]);

  if (checks[0]) {
    return { packageManager: PackageManager.NPM, hasLockfile: true };
  }
  if (checks[1]) {
    return { packageManager: PackageManager.YARN, hasLockfile: true };
  }
  if (checks[2]) {
    return { packageManager: PackageManager.PNPM, hasLockfile: true };
  }

  return { packageManager: PackageManager.UNKNOWN, hasLockfile: false };
}

export async function parseLockfile(
  projectPath: string,
  packageManager: PackageManager,
): Promise<NormalizedDependency[]> {
  switch (packageManager) {
    case PackageManager.NPM:
      return parseNpmLockfile(projectPath);
    case PackageManager.YARN:
      return parseYarnLockfile(projectPath);
    case PackageManager.PNPM:
      throw new Error('pnpm lockfile parsing is not yet supported. Coming in Phase 2.');
    default:
      return [];
  }
}

export { parsePackageJson } from './package-json.parser.js';
export { parseNpmLockfile } from './npm-lockfile.parser.js';
export { parseYarnLockfile } from './yarn-lockfile.parser.js';
