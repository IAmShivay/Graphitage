import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Anybody, Inter, Kalam, Martian_Mono } from 'next/font/google';
import { ThemeProvider } from '@/context/theme-context';
import { DeferredWidgets } from '@/components/deferred-widgets';
import { env } from '@/config/env';
import { PALETTE, SEO_STRINGS } from '@/constants/index';
import { indexable, organizationJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/json-ld';

import './globals.css';

const anybody = Anybody({
  variable: '--font-anybody',
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
});

// Handwritten margin notes ("graphite pencil" annotations) — Kalam, from the Indian Type Foundry.
const kalam = Kalam({
  variable: '--font-kalam',
  weight: '400',
  subsets: ['latin', 'latin-ext'],
});

const martianMono = Martian_Mono({
  variable: '--font-martian-mono',
  subsets: ['latin', 'latin-ext'],
  axes: ['wdth'],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: SEO_STRINGS.THEME_COLOR_DARK },
    { media: "(prefers-color-scheme: light)", color: SEO_STRINGS.THEME_COLOR_LIGHT },
  ],
  colorScheme: "dark light",
};

export const metadata: Metadata = {
  ...(env.siteUrl ? { metadataBase: new URL(env.siteUrl) } : {}),
  title: { default: SEO_STRINGS.TITLE_DEFAULT, template: SEO_STRINGS.TITLE_TEMPLATE },
  description: SEO_STRINGS.DESCRIPTION,
  keywords: [...SEO_STRINGS.KEYWORDS],
  applicationName: SEO_STRINGS.SITE_NAME,
  authors: [{ name: SEO_STRINGS.SITE_NAME }],
  creator: SEO_STRINGS.SITE_NAME,
  publisher: SEO_STRINGS.SITE_NAME,
  formatDetection: { telephone: false, address: false, email: false },
  robots: indexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
    : { index: false, follow: false },
  openGraph: {
    type: SEO_STRINGS.OG_TYPE,
    siteName: SEO_STRINGS.SITE_NAME,
    locale: SEO_STRINGS.LOCALE,
    title: SEO_STRINGS.TITLE_DEFAULT,
    description: SEO_STRINGS.DESCRIPTION,
  },
  twitter: {
    card: SEO_STRINGS.TWITTER_CARD,
    title: SEO_STRINGS.TITLE_DEFAULT,
    description: SEO_STRINGS.DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang={SEO_STRINGS.LANGUAGE}
      {...{ [PALETTE.ATTRIBUTE]: PALETTE.DEFAULT }}
      className={`${anybody.variable} ${inter.variable} ${kalam.variable} ${martianMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col transition-colors duration-300"
        style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
      >
        <JsonLd data={organizationJsonLd()} />
        <ThemeProvider>
          {children}
          <Suspense>
            <DeferredWidgets />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
