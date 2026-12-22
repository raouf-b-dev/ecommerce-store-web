import { connection } from 'next/server';
import { getPublicApiBaseUrl } from '@/lib/api/api-base-url';
import { readErrorTrackingSettings } from '@/lib/error-tracking/settings';

/**
 * Runtime browser config, read per request so one image can serve any API
 * origin (NEXT_PUBLIC_* is frozen at build). Not a BFF: it never calls the API.
 */
export async function GET(): Promise<Response> {
  await connection();
  const errorTracking = readErrorTrackingSettings({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.SENTRY_ENVIRONMENT,
    release: process.env.SENTRY_RELEASE,
    fallbackEnvironment: process.env.NODE_ENV,
  });
  const config = {
    apiBaseUrl: getPublicApiBaseUrl(),
    ...(errorTracking === null
      ? {}
      : {
          sentryDsn: errorTracking.dsn,
          sentryEnvironment: errorTracking.environment,
          ...(errorTracking.release === undefined
            ? {}
            : { sentryRelease: errorTracking.release }),
        }),
  };

  return new Response(
    `window.__STOREFRONT_CONFIG__ = ${JSON.stringify(config)};\n`,
    {
      headers: {
        'Content-Type': 'text/javascript; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    },
  );
}
