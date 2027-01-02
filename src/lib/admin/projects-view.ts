/**
 * Pure helpers for the admin Work screens: telling our own products from client work,
 * searching and filtering the list, and the small form helpers. No I/O, so the rules
 * can be tested with plain fixtures.
 */

export type ProjectKind = 'product' | 'client';

export const KIND_LABEL: Record<ProjectKind, string> = {
  product: 'Our product',
  client: 'Client work',
};

/** A project is "ours" when its client is the company itself. */
export function kindOf(client: string, ownerName: string): ProjectKind {
  return client.trim().toLowerCase() === ownerName.trim().toLowerCase()
    ? 'product'
    : 'client';
}

/** Database rows created as demo content carry this slug prefix. */
export const SAMPLE_SLUG_PREFIX = 'sample-';

export function isSampleSlug(slug: string): boolean {
  return slug.startsWith(SAMPLE_SLUG_PREFIX);
}

export interface ProjectRow {
  /** Database id; null for projects built into the site (read-only) */
  id: string | null;
  slug: string;
  title: string;
  client: string;
  year: number;
  published: boolean;
  kind: ProjectKind;
  sample: boolean;
  /** One line about the project, shown on its card */
  summary?: string;
  platforms: readonly string[];
  /** Where the product runs, when it has a public address */
  liveUrl?: string;
}

export type StatusFilter = 'all' | 'published' | 'draft';
export type KindFilter = 'all' | ProjectKind;

export interface Filters {
  q: string;
  status: StatusFilter;
  kind: KindFilter;
}

export const NO_FILTERS: Filters = { q: '', status: 'all', kind: 'all' };

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

/** Read the filters from the page's query string, ignoring anything unexpected. */
export function parseFilters(
  params: Record<string, string | string[] | undefined>
): Filters {
  const status = first(params.status);
  const kind = first(params.kind);
  return {
    q: first(params.q).trim().slice(0, 80),
    status: status === 'published' || status === 'draft' ? status : 'all',
    kind: kind === 'product' || kind === 'client' ? kind : 'all',
  };
}

export function isFiltered(filters: Filters): boolean {
  return filters.q !== '' || filters.status !== 'all' || filters.kind !== 'all';
}

/** Title, client, slug and platforms are searched, ignoring case and extra spaces. */
export function filterRows(rows: readonly ProjectRow[], filters: Filters): ProjectRow[] {
  const terms = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter(row => {
    if (filters.status === 'published' && !row.published) return false;
    if (filters.status === 'draft' && row.published) return false;
    if (filters.kind !== 'all' && row.kind !== filters.kind) return false;
    if (terms.length === 0) return true;
    const haystack = [row.title, row.client, row.slug, ...row.platforms]
      .join(' ')
      .toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}

const SLUG_MAX = 120;

/** "My New App!" becomes "my-new-app", always a valid slug or an empty string. */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, '');
  return slug;
}

/** Counts words the same way the server does when it checks the summary length. */
export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

/** "12 of 25 words" or "3 words over the limit of 25". */
export function wordsHint(text: string, limit: number): string {
  const count = wordCount(text);
  if (count <= limit) return `${count} of ${limit} words`;
  const over = count - limit;
  return `${over} word${over === 1 ? '' : 's'} over the limit of ${limit}`;
}
