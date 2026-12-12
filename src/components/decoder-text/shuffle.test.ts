import { describe, expect, test } from 'bun:test';
import { glyphs, shuffle } from './shuffle';

const content = [...'Beacon'];

describe('shuffle', () => {
  test('characters before the position are revealed', () => {
    const out = shuffle(content, [], 3);
    expect(out.slice(0, 3)).toEqual([
      { type: 'value', value: 'B' },
      { type: 'value', value: 'e' },
      { type: 'value', value: 'a' },
    ]);
    expect(out).toHaveLength(content.length);
  });

  test('the rest are random katakana glyphs', () => {
    for (const char of shuffle(content, [], 2).slice(2)) {
      expect(char.type).toBe('glyph');
      expect(glyphs).toContain(char.value);
    }
  });

  test('in the second half of a step, glyphs are held from the previous output', () => {
    const previous = content.map(() => ({ type: 'glyph' as const, value: 'ア' }));
    const out = shuffle(content, previous, 2.6);
    expect(out.slice(3).every(c => c.value === 'ア')).toBe(true);
  });

  test('position past the end reveals everything', () => {
    expect(
      shuffle(content, [], content.length)
        .map(c => c.value)
        .join('')
    ).toBe('Beacon');
  });
});
