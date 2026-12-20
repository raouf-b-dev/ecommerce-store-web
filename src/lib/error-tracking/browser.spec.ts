import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  readBrowserErrorTrackingSettings,
  reportClientError,
  startBrowserErrorTracking,
} from '@/lib/error-tracking/browser';

describe('browser error tracking', () => {
  afterEach(() => {
    delete window.__STOREFRONT_CONFIG__;
    vi.unstubAllEnvs();
  });

  it('is off when neither /runtime-config.js nor the build set a DSN', async () => {
    window.__STOREFRONT_CONFIG__ = {
      apiBaseUrl: 'https://api.example.invalid',
    };

    expect(readBrowserErrorTrackingSettings()).toBeNull();
    await expect(startBrowserErrorTracking()).resolves.toBe(false);
    await expect(reportClientError(new Error('boom'))).resolves.toBeUndefined();
  });

  it('reads the runtime values first', () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://build@example.invalid/2');
    window.__STOREFRONT_CONFIG__ = {
      sentryDsn: 'https://runtime@example.invalid/1',
      sentryEnvironment: 'demo',
    };

    expect(readBrowserErrorTrackingSettings()).toEqual({
      dsn: 'https://runtime@example.invalid/1',
      environment: 'demo',
    });
  });

  it('falls back to the build DSN', () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://build@example.invalid/2');

    expect(readBrowserErrorTrackingSettings()?.dsn).toBe(
      'https://build@example.invalid/2',
    );
  });
});
