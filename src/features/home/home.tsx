import { Button } from '~/components/button';
import { Footer } from '~/components/footer';
import { LogoMark } from '~/components/logo';
import { projects } from '~/content/work';
import {
  Chapter,
  ClosingChapter,
  ProcessChapter,
  ServiceChapters,
} from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { HeroTitle } from '~/features/sections/hero-title';
import { KineticLine } from '~/features/sections/kinetic-line';
import { WorkChapters } from '~/features/work/work-chapters';
import { Magnetic } from '~/motion/magnetic';
import { WorldDriver } from '~/three/world/world-driver';
import { cta, hero, servicesSection, story, workSection } from './content';

export function Home() {
  return (
    <div id="home" className={styles.page}>
      <WorldDriver rootId="home" />

      <section
        className={styles.hero}
        data-chapter
        data-stage="orb"
        data-side={1}
        aria-labelledby="hero-title"
      >
        <div className={styles.heroCopy}>
          <HeroTitle id="hero-title" text={hero.title} className={styles.heroTitle} />
          <p className={styles.heroSubtitle} data-hero-follow>
            {hero.subtitle}
          </p>
          <div className={styles.heroActions} data-hero-follow>
            <Magnetic>
              <Button href={cta.href} iconEnd="arrow-right" iconHoverShift>
                {cta.label}
              </Button>
            </Magnetic>
            <Button href={hero.secondary.href} secondary>
              {hero.secondary.label}
            </Button>
          </div>
        </div>
        {/* Without 3D the hero still carries the mark */}
        <div className={styles.heroStatic} aria-hidden>
          <LogoMark className={styles.heroMark} />
        </div>
      </section>

      <Chapter id="story" stage="laptop" side={-1} tall label={story.line}>
        <KineticLine text={story.line} trigger="#story" className={styles.kinetic} />
        <p className={styles.body}>{story.body}</p>
      </Chapter>

      {projects.length > 0 && (
        <div id="work">
          <WorkChapters projects={projects} title={workSection.title} headingLevel={3} />
        </div>
      )}

      <div id="services">
        <ServiceChapters items={servicesSection.items} title={servicesSection.title} />
      </div>

      <ProcessChapter />
      <ClosingChapter />
      <Footer />
    </div>
  );
}
