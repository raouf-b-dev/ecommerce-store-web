import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  connection: vi.fn<() => Promise<void>>(),
}));

vi.mock('next/server', () => ({
  connection: mocks.connection,
}));

import { GET } from '@/app/runtime-config.js/route';

describe('GET /runtime-config.js', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it('serves the runtime API base URL as an uncached script', async () => {
    vi.stubEnv('API_BASE_URL', 'https://runtime.example.com/');

    const response = await GET();

    expect(mocks.connection).toHaveBeenCalledOnce();
    expect(response.headers.get('Content-Type')).toBe(
      'text/javascript; charset=utf-8',
    );
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.text()).toBe(
      'window.__STOREFRONT_CONFIG__ = {"apiBaseUrl":"https://runtime.example.com"};\n',
    );
  });

  it('fails instead of serving an invalid runtime value', async () => {
    vi.stubEnv('API_BASE_URL', 'not a url');

    await expect(GET()).rejects.toThrow();
  });

  it('adds error tracking values when SENTRY_DSN is set', async () => {
    vi.stubEnv('API_BASE_URL', 'https://runtime.example.com');
    vi.stubEnv('SENTRY_DSN', 'https://key@o1.ingest.example.invalid/3');
    vi.stubEnv('SENTRY_ENVIRONMENT', 'demo');
    vi.stubEnv('SENTRY_RELEASE', 'web@0.8.0');

    const response = await GET();

    expect(await response.text()).toBe(
      'window.__STOREFRONT_CONFIG__ = {"apiBaseUrl":"https://runtime.example.com","sentryDsn":"https://key@o1.ingest.example.invalid/3","sentryEnvironment":"demo","sentryRelease":"web@0.8.0"};\n',
    );
  });

  it('keeps error tracking off for a DSN that is not a URL', async () => {
    vi.stubEnv('API_BASE_URL', 'https://runtime.example.com');
    vi.stubEnv('SENTRY_DSN', 'not a dsn');

    const response = await GET();

    expect(await response.text()).not.toContain('sentry');
  });
});
