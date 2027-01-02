import { describe, expect, test } from 'bun:test';
import { BLOCKS, countWords, filterBlocks, normalizeUrl } from './blocks';

describe('BLOCKS', () => {
  test('every block has a unique key and a title', () => {
    const keys = BLOCKS.map(block => block.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const block of BLOCKS) expect(block.title.length).toBeGreaterThan(0);
  });

  test('offers no top-level heading, because the page title is the h1', () => {
    expect(BLOCKS.map(block => block.title)).not.toContain('Heading 1');
  });
});

describe('filterBlocks', () => {
  test('returns every block for an empty or blank query', () => {
    expect(filterBlocks(BLOCKS, '')).toHaveLength(BLOCKS.length);
    expect(filterBlocks(BLOCKS, '   ')).toHaveLength(BLOCKS.length);
  });

  test('finds a block by part of its title, ignoring case', () => {
    expect(filterBlocks(BLOCKS, 'BULL').map(block => block.key)).toEqual(['bullets']);
  });

  test('finds a block by the start of a keyword', () => {
    expect(filterBlocks(BLOCKS, 'check').map(block => block.key)).toContain('todo');
    expect(filterBlocks(BLOCKS, 'snip').map(block => block.key)).toEqual(['code']);
  });

  test('does not match the middle of a keyword', () => {
    expect(filterBlocks(BLOCKS, 'ippet')).toEqual([]);
  });

  test('returns nothing when no block matches', () => {
    expect(filterBlocks(BLOCKS, 'zzzz')).toEqual([]);
  });
});

describe('normalizeUrl', () => {
  test('adds https:// to a bare address', () => {
    expect(normalizeUrl('example.com/a')).toBe('https://example.com/a');
  });

  test('keeps http, https, mailto, tel, paths and anchors as they are', () => {
    for (const value of [
      'http://a.com',
      'https://a.com',
      'mailto:a@b.com',
      'tel:+123',
      '/work/x',
      '#top',
    ])
      expect(normalizeUrl(value)).toBe(value);
  });

  test('trims, and returns empty for blank input so the link is removed', () => {
    expect(normalizeUrl('  a.com  ')).toBe('https://a.com');
    expect(normalizeUrl('   ')).toBe('');
  });

  test('never passes a script address through as a link target', () => {
    expect(normalizeUrl('javascript:alert(1)')).toBe('https://javascript:alert(1)');
  });
});

describe('countWords', () => {
  test('counts words and ignores Markdown marks', () => {
    expect(countWords('## Hello world\n\n- one\n- **two** three')).toBe(5);
  });

  test('is zero for empty text', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('  \n ')).toBe(0);
  });
});
