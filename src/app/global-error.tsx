'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/error-tracking/browser';

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    void reportClientError(error, error.digest);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main id="main" tabIndex={-1} className="outline-none">
          <h1>Something went wrong</h1>
          <p>The shop could not be loaded. You can try again.</p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
