import { describe, expect, it } from 'vitest';
import type { ErrorEvent } from '@sentry/browser';
import {
  NO_PERSONAL_DATA,
  readErrorTrackingSettings,
  stripRequestData,
} from '@/lib/error-tracking/settings';

describe('readErrorTrackingSettings', () => {
  it('is off without a DSN, so local and mock runs send nothing', () => {
    expect(readErrorTrackingSettings({})).toBeNull();
    expect(readErrorTrackingSettings({ dsn: ' ', fallbackDsn: '' })).toBeNull();
  });

  it('is off for a DSN that is not an http(s) URL', () => {
    expect(
      readErrorTrackingSettings({ dsn: 'javascript:alert(1)' }),
    ).toBeNull();
    expect(readErrorTrackingSettings({ dsn: 'not a dsn' })).toBeNull();
  });

  it('prefers explicit values over the fallbacks', () => {
    expect(
      readErrorTrackingSettings({
        dsn: 'https://runtime@example.invalid/1',
        environment: 'demo',
        release: 'web@abc',
        fallbackDsn: 'https://build@example.invalid/2',
        fallbackEnvironment: 'production',
      }),
    ).toEqual({
      dsn: 'https://runtime@example.invalid/1',
      environment: 'demo',
      release: 'web@abc',
    });
  });

  it('falls back to the build DSN and NODE_ENV, without a release', () => {
    expect(
      readErrorTrackingSettings({
        fallbackDsn: 'https://build@example.invalid/2',
        fallbackEnvironment: 'production',
      }),
    ).toEqual({
      dsn: 'https://build@example.invalid/2',
      environment: 'production',
    });
  });
});

it('turns every personal data switch off', () => {
  expect(NO_PERSONAL_DATA).toMatchObject({
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    stackFrameVariables: false,
  });
});

describe('stripRequestData', () => {
  it('keeps only the method and the path', () => {
    const event: ErrorEvent = {
      type: undefined,
      request: {
        method: 'GET',
        url: 'https://shop.example.invalid/search?q=gift#top',
        headers: { cookie: 'session=1' },
        cookies: { session: '1' },
        query_string: 'q=gift',
      },
    };

    expect(stripRequestData(event).request).toEqual({
      method: 'GET',
      url: 'https://shop.example.invalid/search',
    });
  });

  it('leaves events without a request untouched', () => {
    const event: ErrorEvent = { type: undefined, message: 'boom' };

    expect(stripRequestData(event)).toBe(event);
  });
});
