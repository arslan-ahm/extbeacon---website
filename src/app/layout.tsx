// Global CSS first: layers.css fixes the cascade layer order for every stylesheet after it
import '~/styles/layers.css';
import '~/styles/reset.css';
import '~/styles/global.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { type ReactNode, ViewTransition } from 'react';
import { JsonLd } from '~/components/json-ld';
import { Progress } from '~/components/progress';
import { SmoothScroll } from '~/components/smooth-scroll/smooth-scroll';
import {
  DEFAULT_THEME,
  RootThemeProvider,
  themeColorMeta,
} from '~/components/theme-provider';
import { themeScript } from '~/components/theme-provider/theme-script';
import { themeStyles } from '~/components/theme-provider/theme-styles';
import { VisuallyHidden } from '~/components/visually-hidden';
import { config } from '~/config';
import { projects } from '~/content/work';
import { MainContent } from '~/layouts/main-content';
import { Navbar } from '~/layouts/navbar';
import styles from '~/layouts/root.module.css';
import { getPostCount } from '~/lib/posts.server';
import { organizationJsonLd, websiteJsonLd } from '~/lib/schema';
import { PageTransition } from '~/motion/page-transition';
import { QualityProvider } from '~/three/quality-context';
import { ThreeLayer } from '~/three/three-layer';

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
  description: config.tagline,
  applicationName: config.name,
  authors: [{ name: config.name, url: config.url }],
  creator: config.name,
  openGraph: { siteName: config.name, type: 'website', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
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

export default async function RootLayout({ children }: { children: ReactNode }) {
  const hasArticles = (await getPostCount()) > 0;
  const hasWork = projects.length > 0;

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
        <RootThemeProvider>
          <Progress />
          <VisuallyHidden showOnFocus as="a" className={styles.skip} href="#main-content">
            Skip to main content
          </VisuallyHidden>
          <QualityProvider>
            <SmoothScroll />
            <Navbar hasArticles={hasArticles} hasWork={hasWork} />
            <ViewTransition>
              <MainContent className={styles.container}>{children}</MainContent>
            </ViewTransition>
            <ThreeLayer />
            <PageTransition />
          </QualityProvider>
        </RootThemeProvider>
      </body>
    </html>
  );
}
