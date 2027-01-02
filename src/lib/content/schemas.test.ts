import { describe, expect, test } from 'bun:test';
import {
  articleSchema,
  checked,
  field,
  firstIssue,
  list,
  projectSchema,
  researchSchema,
} from './schemas';

const article = {
  slug: 'hello-world',
  title: 'Hello world',
  abstract: 'A short summary.',
  body: 'First paragraph.\n\nSecond paragraph.',
  publishedOn: '2026-12-16',
  banner: '',
  featured: false,
  published: true,
};

const project = {
  slug: 'shopfront',
  title: 'Shopfront',
  client: 'A retail client',
  year: 2026,
  summary: 'An online shop built for fast checkout.',
  services: ['Web design', 'Development'],
  platforms: ['Web'] as const,
  url: '',
  featured: false,
  published: true,
  position: 0,
};

const research = {
  slug: 'research-users',
  title: 'Who will use it',
  meta: 'Users',
  body: 'We talk to the people who will use the product.',
  position: 0,
  published: true,
};

describe('articleSchema', () => {
  test('accepts a complete article', () => {
    expect(articleSchema.safeParse(article).success).toBe(true);
  });

  test('accepts Markdown from the editor and rejects an article over the length limit', () => {
    const markdown = '## Heading\n\nSome **bold** text.\n\n- one\n- two';
    expect(articleSchema.safeParse({ ...article, body: markdown }).success).toBe(true);
    expect(
      articleSchema.safeParse({ ...article, body: 'a'.repeat(100_001) }).success
    ).toBe(false);
  });

  test('accepts a banner that is a site path or https address', () => {
    expect(
      articleSchema.safeParse({ ...article, banner: '/work/a/cover.png' }).success
    ).toBe(true);
    expect(
      articleSchema.safeParse({ ...article, banner: 'https://x.test/a.png' }).success
    ).toBe(true);
  });

  test.each([
    ['slug with a path', { slug: '../secret' }],
    ['uppercase slug', { slug: 'Hello' }],
    ['empty title', { title: '   ' }],
    ['bad date', { publishedOn: '16/12/2026' }],
    ['javascript banner', { banner: 'javascript:alert(1)' }],
    ['protocol-relative banner', { banner: '//evil.test/x.png' }],
    ['empty body', { body: '' }],
  ])('rejects %s', (_label, change) => {
    expect(articleSchema.safeParse({ ...article, ...change }).success).toBe(false);
  });
});

describe('projectSchema', () => {
  test('accepts a complete project', () => {
    expect(projectSchema.safeParse(project).success).toBe(true);
  });

  test('limits the summary to 25 words', () => {
    const long = Array.from({ length: 26 }, () => 'word').join(' ');
    const result = projectSchema.safeParse({ ...project, summary: long });
    expect(result.success).toBe(false);
    expect(result.error && firstIssue(result.error)).toContain('25 words');
  });

  test('needs a platform and a service', () => {
    expect(projectSchema.safeParse({ ...project, platforms: [] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...project, services: [] }).success).toBe(false);
  });

  test('rejects an unknown platform and a non-https url', () => {
    expect(
      projectSchema.safeParse({ ...project, platforms: ['Mainframe'] }).success
    ).toBe(false);
    expect(projectSchema.safeParse({ ...project, url: 'http://x.test' }).success).toBe(
      false
    );
  });
});

describe('researchSchema', () => {
  test('accepts a complete topic and rejects an empty title', () => {
    expect(researchSchema.safeParse(research).success).toBe(true);
    expect(researchSchema.safeParse({ ...research, title: '' }).success).toBe(false);
  });
});

describe('form helpers', () => {
  test('reads fields, checkboxes and lists from form data', () => {
    const form = new FormData();
    form.set('title', '  Hi  ');
    form.set('featured', 'on');
    form.set('services', 'Web design, Development\nCloud');
    expect(field(form, 'title')).toBe('  Hi  ');
    expect(field(form, 'missing')).toBe('');
    expect(checked(form, 'featured')).toBe(true);
    expect(checked(form, 'published')).toBe(false);
    expect(list(field(form, 'services'))).toEqual(['Web design', 'Development', 'Cloud']);
  });
});
