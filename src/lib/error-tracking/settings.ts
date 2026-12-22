import type { ErrorEvent, ExhaustiveDataCollection } from '@sentry/browser';

/**
 * Error tracking with Sentry, off unless a DSN is configured. The server reads
 * `SENTRY_DSN`; the browser reads the same value from /runtime-config.js, or
 * `NEXT_PUBLIC_SENTRY_DSN` frozen at build. Only errors are sent: no tracing,
 * replay or breadcrumbs, and every data collection switch is off.
 */
export interface ErrorTrackingSettings {
  readonly dsn: string;
  readonly environment: string;
  /** Omitted unless configured; Sentry then groups events without a release. */
  readonly release?: string;
}

export interface ErrorTrackingConfigSource {
  readonly dsn?: string;
  readonly environment?: string;
  readonly release?: string;
  readonly fallbackDsn?: string;
  readonly fallbackEnvironment?: string;
}

/** Returns null when error tracking is off (no valid DSN), which is the local default. */
export function readErrorTrackingSettings(
  source: ErrorTrackingConfigSource,
): ErrorTrackingSettings | null {
  const dsn = httpUrl(nonEmpty(source.dsn) ?? nonEmpty(source.fallbackDsn));
  if (dsn === undefined) return null;
  const release = nonEmpty(source.release);
  return {
    dsn,
    environment:
      nonEmpty(source.environment) ??
      nonEmpty(source.fallbackEnvironment) ??
      'development',
    ...(release === undefined ? {} : { release }),
  };
}

/** Every collection switch off: an error event carries the stack and the tags we set. */
export const NO_PERSONAL_DATA = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: false, response: false },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection;

/** Keeps only the method and path: query strings and fragments can hold search terms or tokens. */
export function stripRequestData(event: ErrorEvent): ErrorEvent {
  if (event.request === undefined) return event;
  const { method, url } = event.request;
  return {
    ...event,
    request: {
      ...(method === undefined ? {} : { method }),
      url: url === undefined ? undefined : withoutQuery(url),
    },
  };
}

export function withoutQuery(url: string): string {
  return url.split(/[?#]/)[0] ?? url;
}

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
}

function httpUrl(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? value
      : undefined;
  } catch {
    return undefined;
  }
}
