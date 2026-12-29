import { Button } from '~/components/button';
import { Chapter, type Side } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { type Project, projectScreens } from '~/lib/work';

/**
 * One chapter per project: the pixels build the project's first captured device
 * and its screen shows the capture. Projects alternate sides of the page.
 */
export function WorkChapters({
  projects,
  title,
  headingLevel = 2,
}: {
  projects: readonly Project[];
  /** Shown once, above the first project (the home page names the block) */
  title?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return projects.map((project, i) => {
    const first = projectScreens(project)[0];
    if (!first) return null;
    const side: Side = i % 2 === 0 ? 1 : -1;
    const titleId = `work-${project.slug}`;

    return (
      <Chapter
        key={project.slug}
        stage={first.device}
        side={side}
        screen={first.screen.image.src}
        labelledBy={titleId}
      >
        {i === 0 && title && <h2 className={styles.label}>{title}</h2>}
        <p className={styles.meta}>
          {project.client}, {project.year}
        </p>
        <Heading id={titleId} className={styles.chapterTitle}>
          {project.title}
        </Heading>
        <p className={styles.body}>{project.summary}</p>
        <p className={styles.tags}>{project.services.join(', ')}</p>
        <Button href={`/work/${project.slug}`} secondary iconEnd="arrow-right">
          View project
        </Button>
      </Chapter>
    );
  });
}
