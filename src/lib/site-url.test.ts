import { describe, expect, test } from 'bun:test';
import { FALLBACK_SITE_URL, resolveSiteUrl } from './site-url';

describe('resolveSiteUrl', () => {
  test('an explicit site URL wins over everything', () => {
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: 'https://extbeacon.com/',
        VERCEL_PROJECT_PRODUCTION_URL: 'extbeacon-site.vercel.app',
      })
    ).toBe('https://extbeacon.com');
  });

  test('on Vercel, the production .vercel.app address is used when no domain is set', () => {
    expect(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'extbeacon-site.vercel.app' })
    ).toBe('https://extbeacon-site.vercel.app');
  });

  test('a Vercel value that already has a protocol is kept as given', () => {
    expect(
      resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'http://preview.example' })
    ).toBe('http://preview.example');
  });

  test('nothing configured falls back to the company domain', () => {
    expect(resolveSiteUrl({})).toBe(FALLBACK_SITE_URL);
  });

  test('blank values are ignored', () => {
    expect(
      resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: '  ', VERCEL_PROJECT_PRODUCTION_URL: '' })
    ).toBe(FALLBACK_SITE_URL);
  });
});
