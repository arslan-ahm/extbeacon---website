import type { ReactNode } from 'react';
import { Button } from '~/components/button';
import { closing, cta } from '~/features/home/content';
import { Magnetic } from '~/motion/magnetic';
import type { StageName } from '~/three/voxels/targets';
import type { WorldMode } from '~/three/world/world-state';
import styles from './chapters.module.css';
import { ProcessSteps } from './process-steps';

/** Where the 3D sits on desktop (data-side). The text panel takes the other side. */
export type Side = -1 | 0 | 1;
export const align = (side: Side) =>
  side === 1 ? 'start' : side === -1 ? 'end' : 'center';

/**
 * One scroll chapter: a tall section whose text panel stays pinned while the
 * pixels behind it become `stage`.
 */
export function Chapter({
  id,
  stage,
  side,
  screen,
  mode,
  tall,
  label,
  labelledBy,
  children,
}: {
  id?: string;
  stage: StageName;
  side: Side;
  screen?: string;
  /** What the device's screen shows (data-mode); a screenshot unless told otherwise */
  mode?: WorldMode;
  tall?: boolean;
  label?: string;
  labelledBy?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={styles.chapter}
      data-chapter
      data-stage={stage}
      data-side={side}
      data-screen={screen}
      data-mode={mode}
      data-tall={tall || undefined}
      aria-label={label}
      aria-labelledby={labelledBy}
    >
      <div className={styles.sticky}>
        <div className={styles.panel} data-align={align(side)}>
          {children}
        </div>
      </div>
    </section>
  );
}

/** A four-step fly-past: four pillars, one per step, lit as the camera passes. */
export function ProcessChapter({
  id = 'process',
  title,
  steps,
}: {
  id?: string;
  title: string;
  steps: { title: string; description: string }[];
}) {
  return (
    <section
      id={id}
      className={styles.process}
      data-chapter
      data-stage="pillars"
      data-side={0}
      aria-labelledby={`${id}-title`}
    >
      <div className={styles.processSticky}>
        <h2 id={`${id}-title`} className={styles.processTitle}>
          {title}
        </h2>
        <ProcessSteps steps={steps} trigger={`#${id}`} />
      </div>
    </section>
  );
}

/** The closing call to action: the orb becomes a beacon. Holds the page's one marquee. */
export function ClosingChapter({
  title = closing.title,
  subtitle = closing.subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section
      id="contact"
      className={styles.closing}
      data-chapter
      data-stage="beacon"
      data-side={1}
      aria-labelledby="closing-title"
    >
      <div className={styles.closingCopy}>
        <h2 id="closing-title" className={styles.closingTitle}>
          {title}
        </h2>
        <p className={styles.body}>{subtitle}</p>
        <Magnetic max={18}>
          <Button
            href={cta.href}
            iconEnd="arrow-right"
            iconHoverShift
            className={styles.bigCta}
          >
            {cta.label}
          </Button>
        </Magnetic>
      </div>
      <div className={styles.marquee} aria-hidden>
        {[0, 1].map(copy => (
          <ul key={copy} className={styles.marqueeTrack}>
            {closing.disciplines.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ))}
      </div>
      <p className={styles.visuallyHidden}>{closing.disciplines.join(', ')}</p>
    </section>
  );
}
