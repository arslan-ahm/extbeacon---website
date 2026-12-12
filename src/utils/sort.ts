export type SortDirection = 'asc' | 'desc';

/** Sort a copy of `arr` by the value `key` returns. */
export function sortBy<T, K extends string | number>(
  arr: readonly T[],
  key: (item: T) => K,
  dir: SortDirection = 'asc'
): T[] {
  return [...arr].sort((a, b) => {
    const res = compare(key(a), key(b));
    return dir === 'asc' ? res : -res;
  });
}

function compare<K extends string | number>(a: K, b: K): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
