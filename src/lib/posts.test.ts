import { describe, expect, test } from 'bun:test';
import { isValidSlug, type PostSummary, splitFeatured } from './posts';

const post = (slug: string, date: string, featured?: boolean): PostSummary => ({
  slug,
  timecode: '00:00:00:00',
  frontmatter: { title: slug, abstract: '', date, ...(featured ? { featured } : {}) },
});

describe('isValidSlug', () => {
  test.each(['hello', 'hello-world', 'a1-b2-c3', '2026-recap'])('accepts %p', slug => {
    expect(isValidSlug(slug)).toBe(true);
  });

  test.each([
    '',
    '../secret',
    'a/b',
    'a\\b',
    'Hello',
    'hello_world',
    '-leading',
    'trailing-',
    'double--dash',
    'hello.mdx',
    'héllo',
    'hello world',
  ])('rejects %p', slug => {
    expect(isValidSlug(slug)).toBe(false);
  });
});

describe('splitFeatured', () => {
  test('sorts newest first and pulls out the newest featured post', () => {
    const result = splitFeatured([
      post('old', '2025-01-01'),
      post('feat-old', '2025-06-01', true),
      post('new', '2026-03-01'),
      post('feat-new', '2026-01-01', true),
    ]);
    expect(result.featured?.slug).toBe('feat-new');
    expect(result.posts.map(p => p.slug)).toEqual(['new', 'feat-old', 'old']);
  });

  test('no featured post leaves every post in the list', () => {
    const result = splitFeatured([post('a', '2025-01-01'), post('b', '2026-01-01')]);
    expect(result.featured).toBeUndefined();
    expect(result.posts.map(p => p.slug)).toEqual(['b', 'a']);
  });

  test('empty input', () => {
    expect(splitFeatured([])).toEqual({ featured: undefined, posts: [] });
  });

  test('does not mutate the input', () => {
    const input = [post('a', '2025-01-01'), post('b', '2026-01-01')];
    splitFeatured(input);
    expect(input.map(p => p.slug)).toEqual(['a', 'b']);
  });
});

describe('article registry', () => {
  test('lists exactly the .mdx files in src/content/articles', async () => {
    const { readdir } = await import('node:fs/promises');
    const { articles } = await import('~/content/articles');
    const dir = new URL('../content/articles/', import.meta.url);
    const files = (await readdir(dir))
      .filter(file => file.endsWith('.mdx'))
      .map(file => file.replace(/\.mdx$/, ''))
      .sort();
    expect(Object.keys(articles).sort()).toEqual(files);
    for (const slug of files) expect(isValidSlug(slug)).toBe(true);
  });
});
