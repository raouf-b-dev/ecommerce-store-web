import type * as SentryNodeModule from '@sentry/node';
import type { Instrumentation } from 'next';
import {
  NO_PERSONAL_DATA,
  readErrorTrackingSettings,
  stripRequestData,
  withoutQuery,
} from '@/lib/error-tracking/settings';

type SentryNode = typeof SentryNodeModule;

let sentry: SentryNode | null = null;

/** Starts Sentry in the Node.js server when SENTRY_DSN is set; otherwise does nothing. */
export async function startServerErrorTracking(
  env: NodeJS.ProcessEnv,
): Promise<boolean> {
  const settings = readErrorTrackingSettings({
    dsn: env.SENTRY_DSN,
    environment: env.SENTRY_ENVIRONMENT,
    release: env.SENTRY_RELEASE,
    fallbackEnvironment: env.NODE_ENV,
  });
  if (settings === null) return false;
  const Sentry = await import('@sentry/node');
  Sentry.init({
    dsn: settings.dsn,
    environment: settings.environment,
    release: settings.release,
    dataCollection: NO_PERSONAL_DATA,
    enableOpenTelemetrySetup: false,
    enableRuntimeChannelInjection: false,
    defaultIntegrations: false,
    integrations: [
      Sentry.eventFiltersIntegration(),
      Sentry.functionToStringIntegration(),
      Sentry.linkedErrorsIntegration(),
      Sentry.dedupeIntegration(),
      Sentry.nodeContextIntegration(),
      Sentry.onUncaughtExceptionIntegration(),
      Sentry.onUnhandledRejectionIntegration(),
    ],
    beforeSend: stripRequestData,
  });
  sentry = Sentry;
  return true;
}

/** `onRequestError` hook: reports server render, route and action errors with the route only. */
export const captureRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  if (sentry === null) return;
  const Sentry = sentry;
  Sentry.withScope((scope) => {
    scope.setTag('http.method', request.method);
    scope.setTag('next.route_type', context.routeType);
    scope.setTag('next.route', context.routePath);
    scope.setContext('request', {
      method: request.method,
      path: withoutQuery(request.path),
    });
    Sentry.captureException(error);
  });
};
