/** Pure helpers for the admin top bar: search entries and notifications. Client-safe. */

export interface SearchEntry {
  label: string;
  /** Short context shown beside the label, e.g. "Blog" or "Page" */
  hint: string;
  href: string;
}

export interface AdminNotification {
  /** Stable, so "read" state survives reloads */
  id: string;
  tone: 'warning' | 'info';
  title: string;
  detail: string;
  href?: string;
}

export const PAGE_ENTRIES: readonly SearchEntry[] = [
  { label: 'Dashboard', hint: 'Page', href: '/supervise/dashboard' },
  { label: 'Blog', hint: 'Page', href: '/supervise/articles' },
  { label: 'Work', hint: 'Page', href: '/supervise/projects' },
  { label: 'Research', hint: 'Page', href: '/supervise/research' },
  { label: 'New article', hint: 'Action', href: '/supervise/articles/new' },
  { label: 'New project', hint: 'Action', href: '/supervise/projects/new' },
  { label: 'New research topic', hint: 'Action', href: '/supervise/research/new' },
];

/**
 * Every word typed must appear in the label or hint. Labels that start with the query
 * come first, then the rest in their original order. Empty query returns nothing.
 */
export function filterEntries(
  entries: readonly SearchEntry[],
  query: string,
  limit = 8
): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const matches = entries.filter(entry => {
    const text = `${entry.label} ${entry.hint}`.toLowerCase();
    return words.every(word => text.includes(word));
  });
  const full = query.trim().toLowerCase();
  const starts = matches.filter(entry => entry.label.toLowerCase().startsWith(full));
  return [...starts, ...matches.filter(entry => !starts.includes(entry))].slice(0, limit);
}

export interface NotificationInput {
  databaseConnected: boolean;
  loginSource: 'environment' | 'development-default' | 'missing';
  sampleRows: number;
  drafts: number;
  analyticsConnected: boolean;
  searchConsole: boolean;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** What needs the owner's attention, most important first. */
export function buildNotifications(input: NotificationInput): AdminNotification[] {
  const list: AdminNotification[] = [];

  if (input.loginSource === 'missing') {
    list.push({
      id: 'login-missing',
      tone: 'warning',
      title: 'Admin login is not configured',
      detail: 'Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET.',
      href: '/supervise/dashboard',
    });
  } else if (input.loginSource === 'development-default') {
    list.push({
      id: 'login-default',
      tone: 'warning',
      title: 'Development login in use',
      detail: 'Set the admin environment variables before launch.',
      href: '/supervise/dashboard',
    });
  }
  if (!input.databaseConnected) {
    list.push({
      id: 'database',
      tone: 'warning',
      title: 'Database not connected',
      detail: 'Content is read-only until Supabase is connected.',
      href: '/supervise/dashboard',
    });
  }
  if (input.sampleRows > 0) {
    list.push({
      id: `sample-${input.sampleRows}`,
      tone: 'info',
      title: `${plural(input.sampleRows, 'sample item')} in the database`,
      detail: 'Delete sample content before launch.',
      href: '/supervise/dashboard',
    });
  }
  if (input.drafts > 0) {
    list.push({
      id: `drafts-${input.drafts}`,
      tone: 'info',
      title: `${plural(input.drafts, 'unpublished draft')}`,
      detail: 'Drafts are hidden from the public site.',
    });
  }
  if (!input.analyticsConnected) {
    list.push({
      id: 'analytics',
      tone: 'info',
      title: 'Visitor analytics not connected',
      detail: 'The dashboard cannot show visitor numbers yet.',
      href: '/supervise/dashboard',
    });
  }
  if (!input.searchConsole) {
    list.push({
      id: 'search-console',
      tone: 'info',
      title: 'Search Console not verified',
      detail: 'Set GOOGLE_SITE_VERIFICATION to the token from Search Console.',
      href: '/supervise/dashboard',
    });
  }
  return list;
}
