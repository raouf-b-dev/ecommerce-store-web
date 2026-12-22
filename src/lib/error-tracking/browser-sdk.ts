import {
  browserApiErrorsIntegration,
  captureException,
  dedupeIntegration,
  eventFiltersIntegration,
  functionToStringIntegration,
  globalHandlersIntegration,
  init,
  isInitialized,
  linkedErrorsIntegration,
} from '@sentry/browser';
import {
  NO_PERSONAL_DATA,
  stripRequestData,
  type ErrorTrackingSettings,
} from '@/lib/error-tracking/settings';

/** Loaded on demand by `startBrowserErrorTracking`; named imports keep the chunk small. */
export function initBrowserSentry(settings: ErrorTrackingSettings): void {
  if (isInitialized()) return;
  init({
    dsn: settings.dsn,
    environment: settings.environment,
    release: settings.release,
    dataCollection: NO_PERSONAL_DATA,
    defaultIntegrations: false,
    integrations: [
      eventFiltersIntegration(),
      functionToStringIntegration(),
      browserApiErrorsIntegration(),
      globalHandlersIntegration(),
      linkedErrorsIntegration(),
      dedupeIntegration(),
    ],
    beforeSend: stripRequestData,
  });
}

export function captureClientError(error: unknown, digest?: string): void {
  if (!isInitialized()) return;
  captureException(
    error,
    digest === undefined ? undefined : { tags: { 'next.digest': digest } },
  );
}
