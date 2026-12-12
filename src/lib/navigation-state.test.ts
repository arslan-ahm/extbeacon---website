import { describe, expect, jest, test } from 'bun:test';
import {
  finishNavigation,
  getNavigationStatus,
  isPageNavigationClick,
  NAVIGATION_TIMEOUT_MS,
  startNavigation,
} from './navigation-state';

const current = { origin: 'https://extbeacon.com', pathname: '/', search: '' };
const click = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
};
const anchor = (
  href: string,
  extra: Partial<{ target: string; hasDownload: boolean }> = {}
) => ({
  href,
  target: '',
  hasDownload: false,
  ...extra,
});

describe('isPageNavigationClick', () => {
  test.each([
    ['/contact', true],
    ['https://extbeacon.com/contact', true],
    ['/?ref=nav', false],
    ['/contact?ref=nav', true],
    ['/', false],
    ['/#about', false],
    ['#about', false],
    ['https://github.com/extbeacon', false],
    ['mailto:hello@extbeacon.com', false],
    ['http://[bad', false],
  ])('%p from / → %p', (href, expected) => {
    expect(isPageNavigationClick(anchor(href), click, current)).toBe(expected);
  });

  test('a different query on the same path is not counted (it could never finish)', () => {
    expect(
      isPageNavigationClick(anchor('/articles?page=2'), click, {
        ...current,
        pathname: '/articles',
        search: '?page=1',
      })
    ).toBe(false);
  });

  test.each([
    ['metaKey'],
    ['ctrlKey'],
    ['shiftKey'],
    ['altKey'],
    ['defaultPrevented'],
  ] as const)('ignored when %s is set', key => {
    expect(
      isPageNavigationClick(anchor('/contact'), { ...click, [key]: true }, current)
    ).toBe(false);
  });

  test('ignores middle and right clicks', () => {
    expect(
      isPageNavigationClick(anchor('/contact'), { ...click, button: 1 }, current)
    ).toBe(false);
    expect(
      isPageNavigationClick(anchor('/contact'), { ...click, button: 2 }, current)
    ).toBe(false);
  });

  test('ignores new-tab targets and downloads, allows _self', () => {
    expect(
      isPageNavigationClick(anchor('/contact', { target: '_blank' }), click, current)
    ).toBe(false);
    expect(
      isPageNavigationClick(anchor('/contact', { hasDownload: true }), click, current)
    ).toBe(false);
    expect(
      isPageNavigationClick(anchor('/contact', { target: '_self' }), click, current)
    ).toBe(true);
  });
});

describe('navigation status', () => {
  test('start, finish and the safety timeout', () => {
    jest.useFakeTimers();
    try {
      expect(getNavigationStatus()).toBe('idle');
      startNavigation();
      expect(getNavigationStatus()).toBe('loading');
      finishNavigation();
      expect(getNavigationStatus()).toBe('idle');

      startNavigation();
      jest.advanceTimersByTime(NAVIGATION_TIMEOUT_MS - 1);
      expect(getNavigationStatus()).toBe('loading');
      jest.advanceTimersByTime(1);
      expect(getNavigationStatus()).toBe('idle');
    } finally {
      jest.useRealTimers();
    }
  });
});
