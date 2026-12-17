import { describe, expect, test } from 'bun:test';
import { screenTextureUrl } from './screen-url';

describe('screenTextureUrl', () => {
  test('static captures go through the image optimizer, smaller on low tier', () => {
    const src = '/_next/static/media/laptop.abc.webp';
    expect(screenTextureUrl(src, 'high')).toBe(
      `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`
    );
    expect(screenTextureUrl(src, 'low')).toBe(
      `/_next/image?url=${encodeURIComponent(src)}&w=1080&q=75`
    );
  });
  test('other urls are untouched', () => {
    expect(screenTextureUrl('/work/x/laptop.png', 'low')).toBe('/work/x/laptop.png');
  });
});
