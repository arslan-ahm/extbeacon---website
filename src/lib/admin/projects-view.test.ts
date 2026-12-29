import { describe, expect, test } from 'bun:test';
import { isValidSlug } from '~/lib/posts';
import {
  filterRows,
  isSampleSlug,
  kindOf,
  NO_FILTERS,
  type ProjectRow,
  parseFilters,
  slugify,
  wordCount,
  wordsHint,
} from './projects-view';

const row = (over: Partial<ProjectRow>): ProjectRow => ({
  id: null,
  slug: 'x',
  title: 'X',
  client: 'Someone',
  year: 2026,
  published: true,
  kind: 'client',
  sample: false,
  platforms: ['Web'],
  ...over,
});

const rows: ProjectRow[] = [
  row({
    slug: 'dropkiwi',
    title: 'DropKiwi',
    client: 'ExtBeacon',
    kind: 'product',
    platforms: ['Web', 'Android'],
  }),
  row({ slug: 'harbor', title: 'Harbor', client: 'Harbor Money', sample: true }),
  row({ slug: 'kiln', title: 'Kiln', client: 'Kiln Analytics', published: false }),
];

describe('kindOf', () => {
  test('the company itself is an own product, ignoring case and spaces', () => {
    expect(kindOf('ExtBeacon', 'ExtBeacon')).toBe('product');
    expect(kindOf('  extbeacon ', 'ExtBeacon')).toBe('product');
  });
  test('anyone else is client work, including a name that only contains ours', () => {
    expect(kindOf('Harbor Money', 'ExtBeacon')).toBe('client');
    expect(kindOf('ExtBeacon Labs', 'ExtBeacon')).toBe('client');
    expect(kindOf('', 'ExtBeacon')).toBe('client');
  });
});

describe('isSampleSlug', () => {
  test('only the sample- prefix counts', () => {
    expect(isSampleSlug('sample-kiln')).toBe(true);
    expect(isSampleSlug('kiln-sample')).toBe(false);
    expect(isSampleSlug('samples')).toBe(false);
  });
});

describe('parseFilters', () => {
  test('reads known values and trims the search', () => {
    expect(parseFilters({ q: '  kiwi ', status: 'draft', kind: 'product' })).toEqual({
      q: 'kiwi',
      status: 'draft',
      kind: 'product',
    });
  });
  test('ignores unknown values and takes the first of repeated params', () => {
    expect(parseFilters({ status: 'archived', kind: ['client', 'product'] })).toEqual({
      q: '',
      status: 'all',
      kind: 'client',
    });
    expect(parseFilters({ kind: 'everything' }).kind).toBe('all');
    expect(parseFilters({ q: ['a', 'b'] }).q).toBe('a');
  });
  test('caps a very long search', () => {
    expect(parseFilters({ q: 'a'.repeat(500) }).q.length).toBe(80);
  });
  test('empty params give no filters', () => {
    expect(parseFilters({})).toEqual(NO_FILTERS);
  });
});

describe('filterRows', () => {
  test('no filters returns everything, in order', () => {
    expect(filterRows(rows, NO_FILTERS).map(r => r.slug)).toEqual([
      'dropkiwi',
      'harbor',
      'kiln',
    ]);
  });
  test('status', () => {
    expect(filterRows(rows, { ...NO_FILTERS, status: 'draft' }).map(r => r.slug)).toEqual(
      ['kiln']
    );
    expect(
      filterRows(rows, { ...NO_FILTERS, status: 'published' }).map(r => r.slug)
    ).toEqual(['dropkiwi', 'harbor']);
  });
  test('kind', () => {
    expect(filterRows(rows, { ...NO_FILTERS, kind: 'product' }).map(r => r.slug)).toEqual(
      ['dropkiwi']
    );
  });
  test('search matches title, client, slug and platform, every word required', () => {
    expect(filterRows(rows, { ...NO_FILTERS, q: 'KIWI' }).length).toBe(1);
    expect(filterRows(rows, { ...NO_FILTERS, q: 'harbor money' }).length).toBe(1);
    expect(filterRows(rows, { ...NO_FILTERS, q: 'android' }).map(r => r.slug)).toEqual([
      'dropkiwi',
    ]);
    expect(filterRows(rows, { ...NO_FILTERS, q: 'harbor kiln' })).toEqual([]);
  });
  test('filters combine', () => {
    expect(
      filterRows(rows, { q: 'a', status: 'published', kind: 'client' }).map(r => r.slug)
    ).toEqual(['harbor']);
  });
  test('nothing matches gives an empty list, not an error', () => {
    expect(filterRows(rows, { ...NO_FILTERS, q: 'zzz' })).toEqual([]);
    expect(filterRows([], NO_FILTERS)).toEqual([]);
  });
});

describe('slugify', () => {
  test('makes a readable address', () => {
    expect(slugify('My New App!')).toBe('my-new-app');
    expect(slugify('  Drop  Kiwi  ')).toBe('drop-kiwi');
    expect(slugify('Café déjà vu')).toBe('cafe-deja-vu');
  });
  test('gives an empty string when nothing usable is left', () => {
    expect(slugify('')).toBe('');
    expect(slugify('!!!')).toBe('');
    expect(slugify('日本語')).toBe('');
  });
  test('never returns a slug the server would reject', () => {
    for (const text of [
      'A--B',
      '-lead',
      'trail-',
      '100% real',
      'x'.repeat(300),
      `${'a'.repeat(119)} b`,
      'Tab\tand\nnewline',
    ]) {
      const slug = slugify(text);
      expect(slug === '' || isValidSlug(slug)).toBe(true);
      expect(slug.length).toBeLessThanOrEqual(120);
    }
  });
});

describe('wordCount and wordsHint', () => {
  test('counts words the way the server does', () => {
    expect(wordCount('')).toBe(0);
    expect(wordCount('  one   two\nthree ')).toBe(3);
  });
  test('hint under the limit', () => {
    expect(wordsHint('one two', 25)).toBe('2 of 25 words');
    expect(wordsHint('', 25)).toBe('0 of 25 words');
  });
  test('hint at and over the limit', () => {
    expect(wordsHint(Array(25).fill('w').join(' '), 25)).toBe('25 of 25 words');
    expect(wordsHint(Array(26).fill('w').join(' '), 25)).toBe(
      '1 word over the limit of 25'
    );
    expect(wordsHint(Array(30).fill('w').join(' '), 25)).toBe(
      '5 words over the limit of 25'
    );
  });
});
