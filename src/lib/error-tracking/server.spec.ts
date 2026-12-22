import { describe, expect, it } from 'vitest';
import {
  captureRequestError,
  startServerErrorTracking,
} from '@/lib/error-tracking/server';

describe('server error tracking', () => {
  it('does not start without SENTRY_DSN', async () => {
    await expect(startServerErrorTracking({ NODE_ENV: 'test' })).resolves.toBe(
      false,
    );
  });

  it('ignores request errors while tracking is off', () => {
    expect(() =>
      captureRequestError(
        new Error('boom'),
        { path: '/products?q=x', method: 'GET', headers: {} },
        {
          routerKind: 'App Router',
          routePath: '/products',
          routeType: 'render',
          revalidateReason: undefined,
        },
      ),
    ).not.toThrow();
  });
});
