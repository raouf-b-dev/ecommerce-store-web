import { startBrowserErrorTracking } from '@/lib/error-tracking/browser';

// Error tracking, off unless a DSN is configured (see src/lib/error-tracking).
void startBrowserErrorTracking();
