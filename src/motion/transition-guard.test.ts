import { describe, expect, test } from 'bun:test';
import { type ClickLike, shouldTransition } from './transition-guard';

const click: ClickLike = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
};
const here = { origin: 'https://extbeacon.com', pathname: '/', search: '' };

describe('shouldTransition', () => {
  test('a plain click to another internal page transitions', () => {
    expect(shouldTransition(click, '/contact', here)).toBe(true);
    expect(shouldTransition(click, 'https://extbeacon.com/studio', here)).toBe(true);
    expect(shouldTransition(click, '/articles?tag=web', here)).toBe(true);
  });

  test('a link that only changes the query of the current page does not transition', () => {
    const page = { ...here, pathname: '/articles', search: '?tag=web' };
    expect(shouldTransition(click, '/articles?tag=3d', page)).toBe(false);
    expect(shouldTransition(click, '/articles', page)).toBe(false);
    expect(shouldTransition(click, '/articles/post-one', page)).toBe(true);
  });

  test('relative paths resolve against the current page', () => {
    const page = { ...here, pathname: '/articles/' };
    expect(shouldTransition(click, 'post-one', page)).toBe(true);
  });

  test('modifier and non-left clicks are left to the browser', () => {
    for (const key of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const) {
      expect(shouldTransition({ ...click, [key]: true }, '/contact', here)).toBe(false);
    }
    expect(shouldTransition({ ...click, button: 1 }, '/contact', here)).toBe(false);
    expect(shouldTransition({ ...click, defaultPrevented: true }, '/contact', here)).toBe(
      false
    );
  });

  test('external, mail and phone links are not intercepted', () => {
    expect(shouldTransition(click, 'https://github.com/x', here)).toBe(false);
    expect(shouldTransition(click, 'mailto:hello@example.com', here)).toBe(false);
    expect(shouldTransition(click, 'tel:+100', here)).toBe(false);
    expect(shouldTransition(click, '//evil.example/path', here)).toBe(false);
  });

  test('hash links and the current page only scroll', () => {
    expect(shouldTransition(click, '#services', here)).toBe(false);
    expect(shouldTransition(click, '/#process', here)).toBe(false);
    expect(shouldTransition(click, '/', here)).toBe(false);
  });

  test('a hash on another page still transitions', () => {
    expect(shouldTransition(click, '/#services', { ...here, pathname: '/contact' })).toBe(
      true
    );
  });

  test('new-tab targets and downloads are left alone', () => {
    expect(shouldTransition(click, '/contact', here, { target: '_blank' })).toBe(false);
    expect(shouldTransition(click, '/contact', here, { target: '_self' })).toBe(true);
    expect(shouldTransition(click, '/file.pdf', here, { download: true })).toBe(false);
  });

  test('unparseable hrefs fall back to the browser', () => {
    expect(shouldTransition(click, 'http://[::1', here)).toBe(false);
  });
});
