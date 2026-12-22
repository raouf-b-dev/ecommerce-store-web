'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { hasHttpStatus } from '@/lib/api/parse-api-error';
import { AuthProvider } from '@/lib/auth/auth-context';
import { startBrowserErrorTracking } from '@/lib/error-tracking/browser';
import { ThemeProvider } from '@/components/theme/theme-provider';
import { ThemeAwareToaster } from '@/components/theme/theme-aware-toaster';
import { MockModeBootstrap } from '@/components/mock/mock-mode-bootstrap';
import { clearStoredCartId } from '@/features/cart/lib/cart-storage';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => {
          if (hasHttpStatus(error, 429)) {
            return false;
          }
          return failureCount < 2;
        },
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    return makeQueryClient();
  }
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  // Not in instrumentation-client.ts: that runs before /runtime-config.js sets the DSN.
  useEffect(() => {
    void startBrowserErrorTracking();
  }, []);

  return (
    <ThemeProvider>
      <MockModeBootstrap>
        <QueryClientProvider client={queryClient}>
          <AuthProvider onClearLocalSideEffects={clearStoredCartId}>
            {children}
          </AuthProvider>
        </QueryClientProvider>
        <ThemeAwareToaster />
      </MockModeBootstrap>
    </ThemeProvider>
  );
}
