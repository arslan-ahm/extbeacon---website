// Global CSS first: layers.css fixes the cascade layer order for every stylesheet after it
import '~/styles/layers.css';
import '~/styles/reset.css';
import '~/styles/global.css';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { type ReactNode, ViewTransition } from 'react';
import { Progress } from '~/components/progress';
import {
  DEFAULT_THEME,
  RootThemeProvider,
  themeColorMeta,
} from '~/components/theme-provider';
import { themeScript } from '~/components/theme-provider/theme-script';
import { themeStyles } from '~/components/theme-provider/theme-styles';
import { VisuallyHidden } from '~/components/visually-hidden';
import { config } from '~/config';
import { MainContent } from '~/layouts/main-content';
import { Navbar } from '~/layouts/navbar';
import styles from '~/layouts/root.module.css';
import { getPostCount } from '~/lib/posts.server';

const montserrat = localFont({
  src: [
    {
      path: '../assets/fonts/montserrat-latin-wght-normal.woff2',
      style: 'normal',
      weight: '100 900',
    },
    {
      path: '../assets/fonts/montserrat-latin-wght-italic.woff2',
      style: 'italic',
      weight: '100 900',
    },
  ],
  variable: '--font-montserrat',
  display: 'block',
});

const ipaGothic = localFont({
  src: '../assets/fonts/ipa-gothic.woff2',
  variable: '--font-ipa-gothic',
  display: 'swap',
  preload: false,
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
};

export const viewport: Viewport = {
  themeColor: themeColorMeta[DEFAULT_THEME],
  colorScheme: 'dark light',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const hasArticles = (await getPostCount()) > 0;

  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      className={`${montserrat.variable} ${ipaGothic.variable}`}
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
        <RootThemeProvider>
          <Progress />
          <VisuallyHidden showOnFocus as="a" className={styles.skip} href="#main-content">
            Skip to main content
          </VisuallyHidden>
          <Navbar hasArticles={hasArticles} />
          <ViewTransition>
            <MainContent className={styles.container}>{children}</MainContent>
          </ViewTransition>
        </RootThemeProvider>
      </body>
    </html>
  );
}
