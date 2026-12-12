'use client';

import { useSyncExternalStore } from 'react';

/**
 * Global "a page navigation is in flight" flag for the App Router, which has no
 * equivalent of a router-wide navigation state. Started by in-app link clicks,
 * finished when the pathname changes (see useNavigationEvents in components/progress).
 */
export type NavigationStatus = 'idle' | 'loading';

let status: NavigationStatus = 'idle';
let safetyTimer: ReturnType<typeof setTimeout> | undefined;

/** A navigation that never lands (network error, aborted) must not leave the page dimmed. */
export const NAVIGATION_TIMEOUT_MS = 10_000;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function startNavigation() {
  if (status === 'loading') return;
  status = 'loading';
  safetyTimer = setTimeout(finishNavigation, NAVIGATION_TIMEOUT_MS);
  emit();
}

export function finishNavigation() {
  clearTimeout(safetyTimer);
  if (status === 'idle') return;
  status = 'idle';
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current status, for tests and non-React callers. */
export function getNavigationStatus(): NavigationStatus {
  return status;
}

export function useNavigationStatus(): NavigationStatus {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => 'idle'
  );
}

/**
 * Should a click on this anchor start a client-side page navigation?
 * Pure so it can be unit tested.
 */
export function isPageNavigationClick(
  anchor: { href: string; target: string; hasDownload: boolean },
  event: {
    button: number;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    defaultPrevented: boolean;
  },
  current: { origin: string; pathname: string; search: string }
): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (anchor.hasDownload || (anchor.target && anchor.target !== '_self')) return false;

  let url: URL;
  try {
    url = new URL(anchor.href, current.origin);
  } catch {
    return false;
  }

  if (url.origin !== current.origin) return false;
  // Only a new pathname counts: completion is detected by the pathname changing,
  // so hash jumps and query-only changes must not start the loading state.
  return url.pathname !== current.pathname;
}
