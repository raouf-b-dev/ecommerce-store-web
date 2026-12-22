import { close, getGlobalScope, type Event } from '@sentry/browser';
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

  it('reports a boundary error when the runtime config arrived after the first start', async () => {
    const sent: Event[] = [];
    getGlobalScope().addEventProcessor((event) => {
      sent.push(event);
      return null;
    });
    await expect(startBrowserErrorTracking()).resolves.toBe(false);

    window.__STOREFRONT_CONFIG__ = {
      sentryDsn: 'https://key@example.invalid/1',
    };
    await reportClientError(new Error('boom'), 'digest-1');

    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.exception?.values?.[0]?.value).toBe('boom');
    expect(sent[0]?.tags).toMatchObject({ 'next.digest': 'digest-1' });
    await close(0);
  });

  it('falls back to the build DSN', () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://build@example.invalid/2');

    expect(readBrowserErrorTrackingSettings()?.dsn).toBe(
      'https://build@example.invalid/2',
    );
  });
});
