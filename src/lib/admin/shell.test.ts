import { describe, expect, test } from 'bun:test';
import {
  buildNotifications,
  filterEntries,
  type NotificationInput,
  type SearchEntry,
} from './shell';

const entries: SearchEntry[] = [
  { label: 'Dashboard', hint: 'Page', href: '/a' },
  { label: 'Why your site feels slow', hint: 'Blog', href: '/b' },
  { label: 'Slow start', hint: 'Work', href: '/c' },
  { label: 'Harbor', hint: 'Work', href: '/d' },
];

describe('filterEntries', () => {
  test('empty or blank query returns nothing', () => {
    expect(filterEntries(entries, '')).toEqual([]);
    expect(filterEntries(entries, '   ')).toEqual([]);
  });
  test('matches case-insensitively, label starts first', () => {
    expect(filterEntries(entries, 'SLOW').map(e => e.href)).toEqual(['/c', '/b']);
  });
  test('every word must match label or hint', () => {
    expect(filterEntries(entries, 'slow work').map(e => e.href)).toEqual(['/c']);
    expect(filterEntries(entries, 'slow zzz')).toEqual([]);
  });
  test('limit applies', () => {
    expect(filterEntries(entries, 'o', 2)).toHaveLength(2);
  });
});

const base: NotificationInput = {
  databaseConnected: true,
  loginSource: 'environment',
  sampleRows: 0,
  drafts: 0,
  analyticsConnected: true,
  searchConsole: true,
};

describe('buildNotifications', () => {
  test('nothing to report when everything is set up', () => {
    expect(buildNotifications(base)).toEqual([]);
  });
  test('warnings come before info', () => {
    const list = buildNotifications({
      ...base,
      databaseConnected: false,
      loginSource: 'development-default',
      analyticsConnected: false,
    });
    expect(list.map(n => n.id)).toEqual(['login-default', 'database', 'analytics']);
    expect(list[0]?.tone).toBe('warning');
  });
  test('counts are pluralised and part of the id', () => {
    const list = buildNotifications({ ...base, sampleRows: 1, drafts: 3 });
    expect(list.map(n => n.title)).toEqual([
      '1 sample item in the database',
      '3 unpublished drafts',
    ]);
    expect(list.map(n => n.id)).toEqual(['sample-1', 'drafts-3']);
  });
  test('missing login is reported', () => {
    expect(buildNotifications({ ...base, loginSource: 'missing' })[0]?.id).toBe(
      'login-missing'
    );
  });
});
