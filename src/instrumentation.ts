import {
  captureRequestError,
  startServerErrorTracking,
} from '@/lib/error-tracking/server';

/**
 * Starts server error tracking when SENTRY_DSN is set (Node.js runtime only).
 *
 * Mock mode adds nothing here: Node MSW is started by
 * `scripts/mock-server-preload.mjs` when running `npm run dev:mock` (NODE_OPTIONS
 * `--import`). Starting `setupServer` here as well would register a second
 * interceptor against a separate module graph.
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  await startServerErrorTracking(process.env);
}

export const onRequestError = captureRequestError;
