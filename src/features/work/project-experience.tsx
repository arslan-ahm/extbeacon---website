'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '~/components/button';
import type { Demo } from '~/lib/work';
import { type DeviceName, worldState } from '~/three/world/world-state';
import styles from './project-experience.module.css';

/** A phone is the natural thing to try on a phone-sized screen. */
const defaultDevice = (): DeviceName =>
  typeof window !== 'undefined' && window.innerWidth < 700 ? 'phone' : 'laptop';

/** Hands the project's demo to the 3D world while the page is open. */
export function DemoBridge({ demo }: { demo: Demo }) {
  useEffect(() => {
    worldState.demo = demo;
    worldState.tryDevice = defaultDevice();
    return () => {
      if (worldState.demo === demo) worldState.demo = null;
    };
  }, [demo]);
  return null;
}

const CHOICES: { device: DeviceName; label: string }[] = [
  { device: 'laptop', label: 'Laptop' },
  { device: 'tablet', label: 'Tablet' },
  { device: 'phone', label: 'Phone' },
];

/** Picks which device the visitor is using in the "try it" chapter, and starts it over. */
export function TryPanel({ app }: { app: string }) {
  const [device, setDevice] = useState<DeviceName>('laptop');
  useEffect(() => {
    setDevice(worldState.tryDevice);
  }, []);
  const choose = (next: DeviceName) => {
    worldState.tryDevice = next;
    worldState.resetCount++;
    setDevice(next);
  };
  return (
    <div className={styles.try}>
      <fieldset className={styles.segmented} aria-label="Device to try">
        {CHOICES.map(choice => (
          <button
            key={choice.device}
            type="button"
            className={styles.segment}
            aria-pressed={device === choice.device}
            onClick={() => choose(choice.device)}
          >
            {choice.label}
          </button>
        ))}
      </fieldset>
      <p className={styles.hint}>
        Click or tap the {device === 'phone' ? 'phone' : device} screen to use a sample of{' '}
        {app}.
      </p>
      <button
        type="button"
        className={styles.reset}
        onClick={() => {
          worldState.resetCount++;
        }}
      >
        Start over
      </button>
    </div>
  );
}

/**
 * A quiet background for the last chapter: a faint grid and a soft glow in the
 * app's own colour that drifts towards the pointer. The devices stay the hero.
 */
export function AmbientBackdrop({ accent }: { accent: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let x = 50;
    let y = 55;
    let goalX = 50;
    let goalY = 55;
    const move = (event: PointerEvent) => {
      goalX = (event.clientX / window.innerWidth) * 100;
      goalY = (event.clientY / window.innerHeight) * 100;
      if (!frame) frame = requestAnimationFrame(step);
    };
    const step = () => {
      x += (goalX - x) * 0.06;
      y += (goalY - y) * 0.06;
      el.style.setProperty('--mx', `${x.toFixed(2)}%`);
      el.style.setProperty('--my', `${y.toFixed(2)}%`);
      frame =
        Math.abs(goalX - x) + Math.abs(goalY - y) > 0.05
          ? requestAnimationFrame(step)
          : 0;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles.backdrop}
      style={{ '--demo-accent': accent } as React.CSSProperties}
      aria-hidden
    >
      <div className={styles.backdropLayer} />
    </div>
  );
}

export interface ToolLinks {
  web?: string | undefined;
  ios?: string | undefined;
  android?: string | undefined;
}

const hostOf = (url: string) => {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

/** The closing banner: where to open or download the tool. */
export function GetToolBanner({
  app,
  accent,
  title,
  links,
  contactHref,
}: {
  app: string;
  accent: string;
  title: string;
  links: ToolLinks;
  contactHref: string;
}) {
  const rows: { key: string; label: string; url: string; cta: string }[] = [];
  if (links.web)
    rows.push({ key: 'web', label: 'Open on the web', url: links.web, cta: 'Open' });
  if (links.ios)
    rows.push({ key: 'ios', label: 'iPhone and iPad', url: links.ios, cta: 'Download' });
  if (links.android)
    rows.push({ key: 'android', label: 'Android', url: links.android, cta: 'Download' });

  return (
    <div
      className={styles.banner}
      style={{ '--demo-accent': accent } as React.CSSProperties}
    >
      <div className={styles.bannerCopy}>
        <h2 id="get-the-tool-title" className={styles.bannerTitle}>
          {title}
        </h2>
        <p className={styles.bannerText}>
          {rows.length > 0
            ? `${app} runs on the web and on your phone. Open it, or install it where you work.`
            : `${app} is available to teams on request.`}
        </p>
      </div>
      {rows.length > 0 ? (
        <ul className={styles.bannerLinks}>
          {rows.map(row => (
            <li key={row.key} className={styles.bannerRow}>
              <span className={styles.bannerRowText}>
                <span className={styles.bannerRowLabel}>{row.label}</span>
                <span className={styles.bannerRowUrl}>{hostOf(row.url)}</span>
              </span>
              <Button
                href={row.url}
                size="s"
                secondary={row.key !== 'web'}
                iconEnd="arrow-up-right"
                target="_blank"
                rel="noopener noreferrer"
              >
                {row.cta}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.bannerLinks}>
          <Button href={contactHref} iconEnd="arrow-right">
            Ask for access
          </Button>
        </div>
      )}
    </div>
  );
}
