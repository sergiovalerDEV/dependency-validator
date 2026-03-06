import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { readFileContent, fileExists } from '../../src/utils/fs.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('readFileContent', () => {
  it('should read a file and return its content', async () => {
    const content = await readFileContent(
      resolve(fixturesDir, 'simple-package.json'),
    );
    const parsed = JSON.parse(content);
    expect(parsed.name).toBe('test-project');
  });

  it('should throw for non-existent files', async () => {
    await expect(
      readFileContent(resolve(fixturesDir, 'nonexistent.json')),
    ).rejects.toThrow();
  });
});

describe('fileExists', () => {
  it('should return true for existing files', async () => {
    const exists = await fileExists(
      resolve(fixturesDir, 'simple-package.json'),
    );
    expect(exists).toBe(true);
  });

  it('should return false for non-existent files', async () => {
    const exists = await fileExists(
      resolve(fixturesDir, 'nonexistent.json'),
    );
    expect(exists).toBe(false);
  });
});
