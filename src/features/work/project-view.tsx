import type { ReactNode } from 'react';
import { Button } from '~/components/button';
import { Chapter, type Side } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { type Project, projectScreens } from '~/lib/work';
import { WorldDriver } from '~/three/world/world-driver';
import {
  AmbientBackdrop,
  DemoBridge,
  GetToolBanner,
  TryPanel,
} from './project-experience';

/**
 * One project's page, from the first device to the next project. The public page and the
 * admin's live preview both render this, so what is edited is what visitors see.
 * No server-only imports here: the preview draws it in the browser.
 */
export function ProjectView({
  project,
  next,
  head,
  tail,
}: {
  project: Project;
  /** The project shown at the end, when there is more than one */
  next?: Project;
  /** Rendered first, e.g. structured data */
  head?: ReactNode;
  /** Rendered last, e.g. the closing section and footer */
  tail?: ReactNode;
}) {
  const screens = projectScreens(project);
  const demo = project.demo;
  const shot = (device: 'laptop' | 'tablet' | 'phone') =>
    screens.find(entry => entry.device === device)?.screen;
  const first = screens[0];

  if (demo && first) {
    const tablet = shot('tablet');
    return (
      <div id="project-page" className={styles.page}>
        {head}
        {/* The devices are the whole show here: no voxel particles on this page */}
        <WorldDriver rootId="project-page" particles={false} />
        <DemoBridge demo={demo} />

        <Chapter
          stage={first.device}
          side={1}
          screen={first.screen.image.src}
          labelledBy="project-title"
        >
          <p className={styles.meta}>
            {project.client}, {project.year}
          </p>
          <h1 id="project-title" className={styles.chapterTitle}>
            {project.title}
          </h1>
          <p className={styles.body}>{project.summary}</p>
          <p className={styles.tags}>
            {[...project.services, ...project.platforms].join(', ')}
          </p>
          <p className={styles.visuallyHidden}>{first.screen.alt}</p>
        </Chapter>

        <Chapter stage="laptop" side={-1} mode="demo" labelledBy="inside-desktop">
          <h2 id="inside-desktop" className={styles.chapterTitle}>
            {demo.story.desktop.title}
          </h2>
          <p className={styles.body}>{demo.story.desktop.text}</p>
        </Chapter>

        {tablet && first.device !== 'tablet' && (
          <Chapter
            stage="tablet"
            side={1}
            screen={tablet.image.src}
            labelledBy="on-tablet"
          >
            <h2 id="on-tablet" className={styles.chapterTitle}>
              On a tablet
            </h2>
            <p className={styles.body}>{tablet.alt}</p>
          </Chapter>
        )}

        <Chapter stage="phone" side={-1} mode="demo" labelledBy="inside-mobile">
          <h2 id="inside-mobile" className={styles.chapterTitle}>
            {demo.story.mobile.title}
          </h2>
          <p className={styles.body}>{demo.story.mobile.text}</p>
        </Chapter>

        <Chapter stage="laptop" side={1} mode="interact" labelledBy="try-it">
          <h2 id="try-it" className={styles.chapterTitle}>
            Try it yourself
          </h2>
          <p className={styles.body}>
            This is a sample of {demo.app}, not the live tool. Open one of the {demo.unit}
            , use “{demo.action}”, and see how it responds.
          </p>
          <TryPanel app={demo.app} />
        </Chapter>

        <section
          id="get-the-tool"
          className={styles.chapter}
          data-chapter
          data-stage="laptop"
          data-mode="suite"
          data-side={0}
          aria-labelledby="get-the-tool-title"
        >
          <AmbientBackdrop accent={demo.accent} />
          <div className={styles.sticky} data-bottom>
            <GetToolBanner
              app={demo.app}
              accent={demo.accent}
              title={`Get ${demo.app}`}
              links={project.links ?? {}}
              contactHref="/contact"
            />
          </div>
        </section>

        {next && (
          <Chapter
            stage={projectScreens(next)[0]?.device ?? 'orb'}
            side={1}
            screen={projectScreens(next)[0]?.screen.image.src}
            labelledBy="next-project"
          >
            <p className={styles.meta}>Next project</p>
            <h2 id="next-project" className={styles.chapterTitle}>
              {next.title}
            </h2>
            <p className={styles.body}>{next.summary}</p>
            <Button href={`/work/${next.slug}`} iconEnd="arrow-right">
              View project
            </Button>
          </Chapter>
        )}

        {tail}
      </div>
    );
  }

  return (
    <div id="project-page" className={styles.page}>
      {head}
      <WorldDriver rootId="project-page" />

      {screens.map(({ device, screen }, i) => {
        const side: Side = i % 2 === 0 ? 1 : -1;
        return (
          <Chapter
            key={device}
            stage={device}
            side={side}
            screen={screen.image.src}
            labelledBy={i === 0 ? 'project-title' : undefined}
            label={i === 0 ? undefined : `${project.title} on ${device}`}
          >
            {i === 0 ? (
              <>
                <p className={styles.meta}>
                  {project.client}, {project.year}
                </p>
                <h1 id="project-title" className={styles.chapterTitle}>
                  {project.title}
                </h1>
                <p className={styles.body}>{project.summary}</p>
                <p className={styles.tags}>
                  {[...project.services, ...project.platforms].join(', ')}
                </p>
                {project.url && (
                  <Button href={project.url} secondary iconEnd="arrow-up-right">
                    Visit the live site
                  </Button>
                )}
              </>
            ) : null}
            {/* The screen itself is drawn in 3D; this is what it shows */}
            <p className={styles.visuallyHidden}>{screen.alt}</p>
          </Chapter>
        );
      })}

      {next && (
        <Chapter
          stage={projectScreens(next)[0]?.device ?? 'orb'}
          side={screens.length % 2 === 0 ? 1 : -1}
          screen={projectScreens(next)[0]?.screen.image.src}
          labelledBy="next-project"
        >
          <p className={styles.meta}>Next project</p>
          <h2 id="next-project" className={styles.chapterTitle}>
            {next.title}
          </h2>
          <p className={styles.body}>{next.summary}</p>
          <Button href={`/work/${next.slug}`} iconEnd="arrow-right">
            View project
          </Button>
        </Chapter>
      )}

      {tail}
    </div>
  );
}
