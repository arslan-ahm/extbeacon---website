'use client';

import { useSyncExternalStore } from 'react';

function subscribe() {
  return () => {};
}

/** `true` once the app has hydrated on the client, `false` during SSR and hydration. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
