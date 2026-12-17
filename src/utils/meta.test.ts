import { describe, expect, test } from 'bun:test';
import { homeMeta } from '~/features/home/content';
import { DEFAULT_SHARE_IMAGE, pageMetadata } from './meta';

const base = { description: 'A page description.', path: '/services' };

describe('pageMetadata', () => {
  test('prefixes the company name and sets the canonical path', () => {
    const meta = pageMetadata({ ...base, title: 'Services' });
    expect(meta.title).toEqual({ absolute: 'ExtBeacon | Services' });
    expect(meta.alternates).toEqual({ canonical: '/services' });
  });

  test('every page declares the en_US locale and a website type', () => {
    const og = pageMetadata({ ...base, title: 'Services' }).openGraph as Record<
      string,
      unknown
    >;
    expect(og.locale).toBe('en_US');
    expect(og.type).toBe('website');
    expect(og).not.toHaveProperty('publishedTime');
  });

  test('an article becomes an Open Graph article with its publish date', () => {
    const og = pageMetadata({
      ...base,
      path: '/articles/shipping-faster',
      title: 'Shipping faster',
      absoluteTitle: true,
      publishedTime: '2026-12-31',
    }).openGraph as Record<string, unknown>;
    expect(og.type).toBe('article');
    expect(og.publishedTime).toBe('2026-12-31');
    expect(og.locale).toBe('en_US');
  });

  test('a relative OG image is passed through for metadataBase to resolve', () => {
    const meta = pageMetadata({
      ...base,
      title: 'Work',
      ogImage: '/static/banner.jpg',
    });
    expect(meta.openGraph).toMatchObject({ images: [{ url: '/static/banner.jpg' }] });
    expect(meta.twitter).toMatchObject({ images: [{ url: '/static/banner.jpg' }] });
  });
});

describe('default share image', () => {
  test('a page without its own image names the 1200x630 card for Open Graph and Twitter', () => {
    const meta = pageMetadata({ ...base, title: 'Services' });
    expect(meta.openGraph).toMatchObject({
      images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630 }],
    });
    expect(meta.twitter).toMatchObject({ images: [{ url: DEFAULT_SHARE_IMAGE }] });
  });
});

describe('search snippet lengths', () => {
  test('the home title stays under the 60-character display limit', () => {
    expect(`ExtBeacon | ${homeMeta.title}`.length).toBeLessThanOrEqual(60);
  });

  test('the home description sits in the 140-160 character snippet range', () => {
    expect(homeMeta.description.length).toBeGreaterThanOrEqual(140);
    expect(homeMeta.description.length).toBeLessThanOrEqual(160);
  });
});
