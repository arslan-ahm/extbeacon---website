import type { ReactNode } from 'react';
import { LogoMark } from '~/components/logo';
import type { StageName } from '~/three/voxels/targets';
import styles from './chapters.module.css';
import { HeroTitle } from './hero-title';

/** The opening chapter of an inner page: a large title over the world's first shape. */
export function PageHero({
  title,
  subtitle,
  stage = 'orb',
  children,
}: {
  title: string;
  subtitle: string;
  stage?: StageName;
  children?: ReactNode;
}) {
  return (
    <section
      className={styles.hero}
      data-chapter
      data-stage={stage}
      data-side={1}
      aria-labelledby="page-title"
    >
      <div className={styles.heroCopy}>
        <HeroTitle
          id="page-title"
          text={title}
          className={styles.heroTitle}
          size="page"
          waitForIntro={false}
        />
        <p className={styles.heroSubtitle} data-hero-follow>
          {subtitle}
        </p>
        {children && (
          <div className={styles.heroActions} data-hero-follow>
            {children}
          </div>
        )}
      </div>
      <div className={styles.heroStatic} aria-hidden>
        <LogoMark className={styles.heroMark} />
      </div>
    </section>
  );
}
