'use client';

import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { ORB_ACCENT, orbCells } from '~/components/logo/orb-cells';
import { INTRO_SEEN_KEY } from '~/components/theme-provider/theme-script';
import { playIntro, resetIntro } from '~/motion/intro';
import { useQuality } from '~/three/quality-context';
import { worldState } from '~/three/world/world-state';
import styles from './preloader.module.css';

/** Never hold a visitor longer than this, whatever is still loading. */
const MAX_WAIT = 6;

// Cells light from the Ember cell outwards, so the mark "charges" from its beacon
const order = orbCells
  .map((cell, i) => ({
    i,
    d: Math.hypot(cell.row - ORB_ACCENT.row, cell.col - ORB_ACCENT.col),
  }))
  .sort((a, b) => a.d - b.d)
  .map(c => c.i);

/**
 * First-visit preloader: the Pixel Orb fills cell by cell with real progress
 * (fonts, device check, the 3D shapes), then clears and the pixels fly in.
 * Return visits in the same session, reduced motion and the static tier skip it.
 */
export function Preloader() {
  const { tier, measured } = useQuality();
  const root = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  // Decide before paint whether the overlay is in play at all
  useLayoutEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (html.hasAttribute('data-returning') || reduce) {
      done.current = true;
      playIntro();
    } else {
      worldState.hold = true;
    }
    return () => {
      worldState.hold = false;
      resetIntro();
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (done.current || !el || !measured) return;

    let fonts = false;
    document.fonts?.ready.then(() => {
      fonts = true;
    });
    const started = performance.now();
    let last = started;
    const cells = Array.from(el.querySelectorAll<HTMLElement>('[data-cell]'));
    let shown = 0;

    const finish = () => {
      if (done.current) return;
      done.current = true;
      gsap.ticker.remove(tick);
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {}
      el.dataset.state = 'exit';
      worldState.hold = false;
      playIntro();
      window.setTimeout(() => {
        el.dataset.state = 'off';
      }, 900);
    };

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const waited = (now - started) / 1000;
      const needsWorld = tier !== 'static';
      const goal =
        waited >= MAX_WAIT
          ? 1
          : (fonts ? 0.35 : 0) + 0.15 + (!needsWorld || worldState.ready ? 0.5 : 0);
      // Ease towards the real progress (time-based, so slow frames don't stall it),
      // never faster than a readable count
      shown = Math.min(
        goal,
        shown + Math.max(dt * 0.3, (goal - shown) * (1 - Math.exp(-dt * 5)))
      );
      const percent = Math.round(shown * 100);
      if (counter.current) counter.current.textContent = String(percent);
      const lit = Math.round(shown * cells.length);
      order.forEach((cellIndex, rank) => {
        cells[cellIndex]?.toggleAttribute('data-lit', rank < lit);
      });
      if (shown >= 0.999) finish();
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [measured, tier]);

  return (
    <div ref={root} className={styles.preloader} data-state="on" aria-hidden>
      <div className={styles.orb}>
        {orbCells.map(cell => (
          <span
            key={`${cell.row}-${cell.col}`}
            data-cell
            data-accent={cell.accent || undefined}
            className={styles.cell}
            style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1 }}
          />
        ))}
      </div>
      <p className={styles.count}>
        <span ref={counter}>0</span>
      </p>
    </div>
  );
}
