import { FALLBACK_SITE_URL } from '~/lib/site-url';

/**
 * Single source of truth for company details.
 * COPY: replace these values with ExtBeacon's real details.
 */
export const config = {
  name: 'ExtBeacon',
  tagline: 'Digital product studio',
  /**
   * Large first word(s) of the home intro. This row never wraps, so keep it short
   * (about 14 characters) or it overflows on phones.
   */
  introTitle: 'Product studio',
  /** Resolved at build time by next.config.ts (see src/lib/site-url.ts) */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? FALLBACK_SITE_URL,
  email: 'hello@extbeacon.com',
  /** Rotating words shown after the tagline on the home page intro. */
  disciplines: ['Web apps', 'Mobile apps', '3D experiences', 'Cloud platforms'],
  social: {
    github: 'https://github.com/extbeacon',
    linkedin: 'https://www.linkedin.com/company/extbeacon',
  },
  twitterHandle: '',
} as const;

export type Config = typeof config;
