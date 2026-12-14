export interface ClickLike {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

/**
 * Whether a link click should play the pixel transition instead of letting the
 * browser handle it. Only plain left clicks to another page on this site qualify:
 * modifier clicks (new tab/window), downloads, other targets, other origins,
 * hash-only jumps and the current page are left alone.
 */
export function shouldTransition(
  event: ClickLike,
  href: string,
  current: { origin: string; pathname: string; search: string },
  attributes: { target?: string | null; download?: boolean } = {}
): boolean {
  if (event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (attributes.download) return false;
  if (attributes.target && attributes.target !== '_self') return false;

  let url: URL;
  try {
    url = new URL(href, current.origin + current.pathname);
  } catch {
    return false;
  }
  if (url.origin !== current.origin) return false;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
  // Same page (a #hash, or only the query changes): the page stays mounted and the
  // reveal waits for a new pathname, so leave these to the router
  if (url.pathname === current.pathname) return false;
  return true;
}
