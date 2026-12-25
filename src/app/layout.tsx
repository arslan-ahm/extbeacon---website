// Global CSS first: layers.css fixes the cascade layer order for every stylesheet after it
import '~/styles/layers.css';
import '~/styles/reset.css';
import '~/styles/global.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { JsonLd } from '~/components/json-ld';
import {
  DEFAULT_THEME,
  RootThemeProvider,
  themeColorMeta,
} from '~/components/theme-provider';
import { themeScript } from '~/components/theme-provider/theme-script';
import { themeStyles } from '~/components/theme-provider/theme-styles';
import { config } from '~/config';
import { homeMeta } from '~/features/home/content';
import { organizationJsonLd, websiteJsonLd } from '~/lib/schema';

// Urbanist variable (SIL OFL 1.1, see src/assets/fonts/Urbanist-OFL.txt)
const urbanist = localFont({
  src: [
    {
      path: '../assets/fonts/urbanist-latin-wght-normal.woff2',
      style: 'normal',
      weight: '100 900',
    },
    {
      path: '../assets/fonts/urbanist-latin-wght-italic.woff2',
      style: 'italic',
      weight: '100 900',
    },
  ],
  variable: '--font-urbanist',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(config.url),
  title: { default: config.name, template: `${config.name} | %s` },
  description: homeMeta.description,
  applicationName: config.name,
  authors: [{ name: config.name, url: config.url }],
  creator: config.name,
  openGraph: {
    siteName: config.name,
    type: 'website',
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
  formatDetection: { email: false, telephone: false, address: false },
  // Set GOOGLE_SITE_VERIFICATION to the token from Search Console; left out when unset
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport: Viewport = {
  themeColor: themeColorMeta[DEFAULT_THEME],
  colorScheme: 'dark light',
};

/**
 * Shell shared by the public site and the /supervise admin. The public chrome (navbar,
 * 3D scene, page transitions) lives in app/(site)/layout.tsx, so the admin stays clean.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={urbanist.variable}
      suppressHydrationWarning
    >
      <head>
        {/* Runs before paint so the saved theme never flashes */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static build-time constant, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static build-time constant, no user input */}
        <style dangerouslySetInnerHTML={{ __html: themeStyles }} />
      </head>
      <body>
        {/* Site-wide entity data: the company and its website, for search engines and AI */}
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <RootThemeProvider>{children}</RootThemeProvider>
      </body>
    </html>
  );
}
