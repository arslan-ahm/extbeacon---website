'use client';

import { usePathname, useRouter } from 'next/navigation';
import { type RefObject, useEffect, useRef, useState } from 'react';
import { getLenis } from '~/components/smooth-scroll/smooth-scroll';
import styles from './page-transition.module.css';
import { shouldTransition } from './transition-guard';

const COVER_MS = 380;
const SPREAD_MS = 260;
/** If the next page never arrives (error, offline), uncover anyway. */
const GIVE_UP_MS = 5000;

interface Pending {
  from: string;
  timer: number;
}

interface Grid {
  cols: number;
  rows: number;
}

function gridFor(width: number, height: number): Grid {
  const size = Math.max(56, width / 18);
  return { cols: Math.ceil(width / size), rows: Math.ceil(height / size) };
}

/**
 * Page changes as a pixel wipe: on a qualifying link click, a grid of cells grows
 * out from the pointer to cover the page, the route changes underneath, and the
 * cells shrink away from the same point. It listens for clicks in the capture
 * phase, so every internal link (next/link included) gets it with no wrapper.
 * Reduced motion keeps plain navigation.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<Pending | null>(null);
  const [grid, setGrid] = useState<Grid>({ cols: 0, rows: 0 });

  useEffect(() => {
    const update = () => setGrid(gridFor(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const onClick = (event: MouseEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (pending.current) return;
      const anchor = (event.target as Element | null)?.closest?.('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const href = anchor.getAttribute('href') ?? '';
      const ok = shouldTransition(event, href, window.location, {
        target: anchor.getAttribute('target'),
        download: anchor.hasAttribute('download'),
      });
      if (!ok) return;

      event.preventDefault();
      const url = new URL(href, window.location.href);
      const destination = url.pathname + url.search + url.hash;
      setOrigin(el, event.clientX, event.clientY);
      el.dataset.state = 'cover';
      const timer = window.setTimeout(() => uncover(el, pending), GIVE_UP_MS);
      pending.current = { from: window.location.pathname, timer };
      window.setTimeout(() => router.push(destination), COVER_MS + SPREAD_MS);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  // The new route has rendered: jump to its top behind the cover, then reveal it
  useEffect(() => {
    const el = root.current;
    const job = pending.current;
    if (!el || !job || job.from === pathname) return;
    const lenis = getLenis();
    if (!window.location.hash) {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    }
    requestAnimationFrame(() => uncover(el, pending));
  }, [pathname]);

  const cells = grid.cols * grid.rows;

  return (
    <div
      ref={root}
      className={styles.overlay}
      data-state="idle"
      aria-hidden
      style={{
        gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
        gridTemplateRows: `repeat(${grid.rows}, 1fr)`,
      }}
    >
      {Array.from({ length: cells }, (_, i) => {
        const col = i % grid.cols;
        const row = Math.floor(i / grid.cols);
        // One Ember cell in roughly every 23, on a fixed pattern
        const ember = (col * 7 + row * 11) % 23 === 0;
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: cells are positional
            key={i}
            className={styles.cell}
            data-ember={ember || undefined}
            style={{ '--col': col, '--row': row } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

/** Reveal the page: the cells shrink away, then the overlay goes idle and accepts the next click. */
function uncover(el: HTMLDivElement, pending: RefObject<Pending | null>) {
  const job = pending.current;
  if (job) window.clearTimeout(job.timer);
  el.dataset.state = 'uncover';
  window.setTimeout(
    () => {
      el.dataset.state = 'idle';
      pending.current = null;
    },
    COVER_MS + SPREAD_MS + 40
  );
}

/** Stagger each cell by its distance from the click, so the wipe spreads from it. */
function setOrigin(el: HTMLDivElement, x: number, y: number) {
  const { innerWidth: w, innerHeight: h } = window;
  const cols = el.style.gridTemplateColumns.match(/\d+/)?.[0] ?? '1';
  const rows = el.style.gridTemplateRows.match(/\d+/)?.[0] ?? '1';
  el.style.setProperty('--ox', String((x / w) * Number(cols)));
  el.style.setProperty('--oy', String((y / h) * Number(rows)));
  el.style.setProperty('--reach', String(Math.hypot(Number(cols), Number(rows))));
}
