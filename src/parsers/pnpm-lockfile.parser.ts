import type { NormalizedDependency } from '../types/index.js';

export async function parsePnpmLockfile(
  _projectPath: string,
): Promise<NormalizedDependency[]> {
  throw new Error('pnpm lockfile parsing is not yet supported. Coming in Phase 2.');
}
