'use client';

import { useEffect } from 'react';
import { RouteError } from '@/components/layout/route-error';
import { reportClientError } from '@/lib/error-tracking/browser';

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    void reportClientError(error, error.digest);
  }, [error]);

  return <RouteError retry={retry} />;
}
