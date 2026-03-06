import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { resolve } from 'node:path';
import { run } from '../../src/cli/index.js';
import { EXIT_CODES } from '../../src/utils/constants.js';

const fixturesDir = resolve(import.meta.dirname, '../fixtures');

describe('CLI', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockRegistrySuccess() {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'pkg',
          versions: {
            '4.18.2': {},
            '4.17.21': {},
            '5.3.3': {},
          },
        }),
        { status: 200 },
      ),
    );
  }

  it('should exit 0 for a clean project', async () => {
    mockRegistrySuccess();

    const code = await run([
      'node',
      'cli',
      resolve(fixturesDir, 'simple-project'),
    ]);
    expect(code).toBe(EXIT_CODES.OK);
  });

  it('should exit 0 in default mode even with issues', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'pkg',
          versions: { '4.18.2': {}, '5.3.3': {} },
        }),
        { status: 200 },
      ),
    );

    const code = await run([
      'node',
      'cli',
      resolve(fixturesDir, 'suspicious-project'),
    ]);
    expect(code).toBe(EXIT_CODES.OK);
  });

  it('should exit 2 in --ci mode with critical errors', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('Not Found', { status: 404 }),
    );

    const code = await run([
      'node',
      'cli',
      resolve(fixturesDir, 'simple-project'),
      '--ci',
    ]);
    expect(code).toBe(EXIT_CODES.CRITICAL_ERRORS);
  });

  it('should exit 1 in --strict mode with warnings', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          name: 'pkg',
          versions: { '4.18.2': {}, '5.3.3': {} },
        }),
        { status: 200 },
      ),
    );

    const code = await run([
      'node',
      'cli',
      resolve(fixturesDir, 'suspicious-project'),
      '--strict',
    ]);
    expect(code).toBe(EXIT_CODES.THRESHOLD_FAILED);
  });

  it('should output JSON when --json is specified', async () => {
    mockRegistrySuccess();

    const logSpy = vi.mocked(console.log);
    await run([
      'node',
      'cli',
      resolve(fixturesDir, 'simple-project'),
      '--json',
    ]);

    const output = logSpy.mock.calls
      .map((call) => call[0])
      .join('');
    const parsed = JSON.parse(output);
    expect(parsed.score).toBeDefined();
    expect(parsed.packageManager).toBeDefined();
  });

  it('should exit 3 for runtime errors', async () => {
    const code = await run([
      'node',
      'cli',
      resolve(fixturesDir, 'nonexistent-project'),
    ]);
    expect(code).toBe(EXIT_CODES.RUNTIME_ERROR);
  });
});
