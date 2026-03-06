import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchPackument, createConcurrencyLimiter } from '../../src/utils/http.js';

describe('fetchPackument', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should fetch and return packument data', async () => {
    const mockData = { name: 'express', versions: { '4.18.2': {} } };
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(mockData), { status: 200 }),
    );

    const result = await fetchPackument('express', 'https://registry.npmjs.org', {
      retries: 0,
    });
    expect(result).toEqual(mockData);
    expect(fetch).toHaveBeenCalledWith(
      'https://registry.npmjs.org/express',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('should return null for 404', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response('Not Found', { status: 404 }),
    );

    const result = await fetchPackument('nonexistent', 'https://registry.npmjs.org', {
      retries: 0,
    });
    expect(result).toBeNull();
  });

  it('should encode scoped package names', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ name: '@scope/pkg' }), { status: 200 }),
    );

    await fetchPackument('@scope/pkg', 'https://registry.npmjs.org', {
      retries: 0,
    });
    expect(fetch).toHaveBeenCalledWith(
      'https://registry.npmjs.org/@scope%2fpkg',
      expect.any(Object),
    );
  });

  it('should retry on failure', async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ name: 'express' }), { status: 200 }),
      );

    const result = await fetchPackument('express', 'https://registry.npmjs.org', {
      retries: 1,
    });
    expect(result).toEqual({ name: 'express' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe('createConcurrencyLimiter', () => {
  it('should limit concurrent executions', async () => {
    const limiter = createConcurrencyLimiter(2);
    let active = 0;
    let maxActive = 0;

    const task = () =>
      limiter(async () => {
        active++;
        maxActive = Math.max(maxActive, active);
        await new Promise((resolve) => setTimeout(resolve, 50));
        active--;
        return maxActive;
      });

    await Promise.all([task(), task(), task(), task()]);
    expect(maxActive).toBeLessThanOrEqual(2);
  });
});
