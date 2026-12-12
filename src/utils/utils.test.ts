import { describe, expect, test } from 'bun:test';
import { clamp } from './clamp';
import { sortBy } from './sort';
import {
  classes,
  cssProps,
  msToNum,
  numToMs,
  numToPx,
  pxToNum,
  pxToRem,
  rgbToThreeColor,
} from './style';
import { formatTimecode, readingTime, zeroPrefix } from './timecode';

describe('clamp', () => {
  test.each([
    [5, 0, 10, 5],
    [-1, 0, 10, 0],
    [11, 0, 10, 10],
    [0, 0, 10, 0],
    [10, 0, 10, 10],
    [0.5, 0, 1, 0.5],
  ])('clamp(%p, %p, %p) = %p', (n, a, b, expected) => {
    expect(clamp(n, a, b)).toBe(expected);
  });

  test('a single bound acts as a maximum', () => {
    expect(clamp(5, 3)).toBe(3);
    expect(clamp(2, 3)).toBe(2);
  });
});

describe('sortBy', () => {
  const items = [{ n: 2 }, { n: 3 }, { n: 1 }];
  test('ascending by default, descending on request, input untouched', () => {
    expect(sortBy(items, i => i.n).map(i => i.n)).toEqual([1, 2, 3]);
    expect(sortBy(items, i => i.n, 'desc').map(i => i.n)).toEqual([3, 2, 1]);
    expect(items.map(i => i.n)).toEqual([2, 3, 1]);
  });

  test('ISO date strings sort chronologically', () => {
    const dates = ['2026-01-10', '2025-12-31', '2026-01-02'];
    expect(sortBy(dates, d => d)).toEqual(['2025-12-31', '2026-01-02', '2026-01-10']);
  });
});

describe('style helpers', () => {
  test('unit conversions', () => {
    expect(pxToNum('24px')).toBe(24);
    expect(numToPx(24)).toBe('24px');
    expect(pxToRem(24)).toBe('1.5rem');
    expect(msToNum('300ms')).toBe(300);
    expect(numToMs(300)).toBe('300ms');
    expect(numToMs('300')).toBe('300ms');
  });

  test('rgbToThreeColor scales 0-255 to 0-1', () => {
    expect(rgbToThreeColor('255 0 51')).toEqual([1, 0, 0.2]);
  });

  test('cssProps prefixes vars, adds units and merges styles', () => {
    expect(
      cssProps({ delay: 200, size: 10, opacity: 0.5, color: 'red' }, { width: 3 })
    ).toEqual({
      '--delay': '200ms',
      '--size': '10px',
      '--opacity': '50%',
      '--color': 'red',
      width: 3,
    } as never);
  });

  test('classes skips falsy values', () => {
    expect(classes('a', false, null, undefined, '', 'b')).toBe('a b');
  });
});

describe('timecode', () => {
  test('zeroPrefix', () => {
    expect(zeroPrefix(0)).toBe('00');
    expect(zeroPrefix(9)).toBe('09');
    expect(zeroPrefix(10)).toBe('10');
  });

  test('formatTimecode', () => {
    expect(formatTimecode(0)).toBe('00:00:00:00');
    expect(formatTimecode(90_000)).toBe('00:01:30:00');
    expect(formatTimecode(3_723_450)).toBe('01:02:03:45');
  });

  test('readingTime is 225 words per minute', () => {
    expect(readingTime('')).toBe(0);
    expect(readingTime('   ')).toBe(0);
    expect(readingTime(Array(225).fill('word').join(' '))).toBe(60_000);
    expect(readingTime('one\ntwo\tthree  four')).toBeCloseTo((4 / 225) * 60_000);
  });
});
