/** The address the company's own site is known by, used when nothing else is configured. */
export const FALLBACK_SITE_URL = 'https://extbeacon.com';

/**
 * The public address of this build, in order of precedence:
 * 1. NEXT_PUBLIC_SITE_URL, set by the owner (e.g. the custom domain once connected)
 * 2. VERCEL_PROJECT_PRODUCTION_URL, which Vercel sets on every build (the .vercel.app address)
 * 3. FALLBACK_SITE_URL
 * Canonical links, the sitemap, robots and structured data all use this value, so it must
 * be the address that really serves the site.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return stripTrailingSlash(explicit);

  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) {
    return stripTrailingSlash(vercel.startsWith('http') ? vercel : `https://${vercel}`);
  }

  return FALLBACK_SITE_URL;
}

const stripTrailingSlash = (url: string) => url.replace(/\/+$/, '');
