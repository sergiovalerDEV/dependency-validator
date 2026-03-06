import { DEFAULTS } from './constants.js';

interface FetchOptions {
  timeout?: number;
  retries?: number;
}

async function fetchWithTimeout(
  url: string,
  timeout: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchPackument(
  packageName: string,
  registryUrl: string,
  options?: FetchOptions,
): Promise<Record<string, unknown> | null> {
  const timeout = options?.timeout ?? DEFAULTS.TIMEOUT;
  const retries = options?.retries ?? DEFAULTS.RETRIES;
  const encodedName = packageName.replace('/', '%2f');
  const url = `${registryUrl}/${encodedName}`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, timeout);
      if (response.status === 404) return null;
      if (!response.ok) {
        throw new Error(`Registry returned ${response.status} for ${packageName}`);
      }
      return (await response.json()) as Record<string, unknown>;
    } catch (error) {
      if (attempt === retries) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          throw new Error(`Request timed out for ${packageName}`);
        }
        throw error;
      }
      const delay = Math.pow(2, attempt) * 100;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return null;
}

export function createConcurrencyLimiter(limit: number) {
  let active = 0;
  const queue: Array<() => void> = [];

  return async function <T>(fn: () => Promise<T>): Promise<T> {
    while (active >= limit) {
      await new Promise<void>((resolve) => queue.push(resolve));
    }
    active++;
    try {
      return await fn();
    } finally {
      active--;
      const next = queue.shift();
      if (next) next();
    }
  };
}
