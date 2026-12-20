import type { Metadata } from 'next';
import Script from 'next/script';
import { Suspense } from 'react';
import { CacheComponentsDynamicMarker } from '@/components/seo/cache-components-dynamic-marker';
import { FocusMainOnNavigate } from '@/components/layout/focus-main-on-navigate';
import { seoConfig } from '@/lib/seo/config';
import { getStorefrontOrigin } from '@/lib/storefront-origin';
import { ThemeScript } from '@/components/theme/theme-script';
import { Providers } from '@/app/providers';
import '@fontsource-variable/inter';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(getStorefrontOrigin()),
  title: {
    default: seoConfig.siteName,
    template: `%s | ${seoConfig.siteName}`,
  },
  description: seoConfig.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning className="font-sans">
      <head>
        <ThemeScript />
      </head>
      <Suspense fallback={null}>
        <CacheComponentsDynamicMarker />
      </Suspense>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <Script src="/runtime-config.js" strategy="beforeInteractive" />
        <Providers>
          <Suspense fallback={null}>
            <FocusMainOnNavigate />
          </Suspense>
          {children}
        </Providers>
      </body>
    </html>
  );
}
