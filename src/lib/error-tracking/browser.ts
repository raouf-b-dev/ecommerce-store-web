import {
  readErrorTrackingSettings,
  type ErrorTrackingSettings,
} from '@/lib/error-tracking/settings';

/** Browser settings: the runtime values first, then NEXT_PUBLIC_* from the build. */
export function readBrowserErrorTrackingSettings(): ErrorTrackingSettings | null {
  const runtime = globalThis.window?.__STOREFRONT_CONFIG__;
  return readErrorTrackingSettings({
    dsn: runtime?.sentryDsn,
    environment: runtime?.sentryEnvironment,
    release: runtime?.sentryRelease,
    fallbackDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    fallbackEnvironment: process.env.NODE_ENV,
  });
}

/** Loads the SDK chunk only when a DSN is configured. A load failure never breaks the shop. */
export async function startBrowserErrorTracking(): Promise<boolean> {
  const settings = readBrowserErrorTrackingSettings();
  if (settings === null) return false;
  try {
    const { initBrowserSentry } =
      await import('@/lib/error-tracking/browser-sdk');
    initBrowserSentry(settings);
    return true;
  } catch (error: unknown) {
    console.warn('Error tracking did not start', error);
    return false;
  }
}

/** Reports an error an error boundary caught; a no-op while tracking is off. */
export async function reportClientError(
  error: unknown,
  digest?: string,
): Promise<void> {
  // An error on the first render reaches its boundary before Providers starts tracking.
  if (!(await startBrowserErrorTracking())) return;
  try {
    const { captureClientError } =
      await import('@/lib/error-tracking/browser-sdk');
    captureClientError(error, digest);
  } catch {
    // Reporting is best effort; the error page still renders.
  }
}
