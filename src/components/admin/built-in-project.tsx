import Image from 'next/image';
import Link from 'next/link';
import { type DeviceKind, type Project, projectScreens } from '~/lib/work';
import { draftOf } from '~/lib/work-draft';
import styles from './admin.module.css';
import { ProjectEditor } from './project-editor';

const DEVICE_LABEL: Record<DeviceKind, string> = {
  laptop: 'Laptop',
  tablet: 'Tablet',
  phone: 'Phone',
};

/**
 * A project that is written in the site's code. The editor shows the real page changing
 * as it is edited; saving means copying the changed lines into the project's file.
 */
export function BuiltInProject({ project }: { project: Project }) {
  const screens = projectScreens(project);

  return (
    <>
      <Link href="/supervise/projects" className={styles.backLink}>
        Back to Projects
      </Link>
      <div className={styles.detailHead}>
        <div>
          <h1 className={styles.title}>{project.title}</h1>
          <div className={styles.tags}>
            {project.sample && (
              <span className={`${styles.tag} ${styles.tagSample}`}>Sample</span>
            )}
            <span className={styles.tag}>Built into the site</span>
          </div>
        </div>
        <div className={styles.actions}>
          <Link
            href={`/work/${project.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.button}
          >
            View on site
          </Link>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.buttonGhost}
            >
              Open live site
            </a>
          )}
        </div>
      </div>

      <ProjectEditor slug={project.slug} initial={draftOf(project)} />

      <section className={styles.section} aria-labelledby="facts-title">
        <h2 id="facts-title" className={styles.sectionTitle}>
          Set in the code
        </h2>
        <dl className={styles.facts}>
          <dt>Web address</dt>
          <dd>/work/{project.slug}</dd>
          <dt>Order</dt>
          <dd>
            {project.order}
            {project.featured ? ', featured' : ''}
          </dd>
          <dt>Interactive demo</dt>
          <dd>
            {project.demo
              ? `Yes, ${project.demo.items.length} items. It is an illustration, not the real app.`
              : 'None'}
          </dd>
        </dl>
      </section>

      <section className={styles.section} aria-labelledby="screens-title">
        <h2 id="screens-title" className={styles.sectionTitle}>
          Screens on the 3D devices
        </h2>
        <div className={styles.shots}>
          {screens.map(({ device, screen }) => (
            <figure
              key={device}
              className={`${styles.shot} ${device === 'phone' ? styles.shotNarrow : ''}`}
            >
              <Image
                className={styles.shotImg}
                src={screen.image.src}
                width={screen.image.width}
                height={screen.image.height}
                sizes="(max-width: 860px) 90vw, 360px"
                alt={screen.alt}
              />
              <figcaption className={styles.shotCaption}>
                <strong>{DEVICE_LABEL[device]}</strong>
                {screen.image.width} by {screen.image.height} pixels
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="edit-title">
        <h2 id="edit-title" className={styles.sectionTitle}>
          How to change it
        </h2>
        <p className={styles.muted} style={{ margin: 0 }}>
          This project is written in the site's code, so it is changed there: edit{' '}
          <code>src/content/work/{project.slug}/project.ts</code> and its images in the{' '}
          <code>screens</code> folder, then deploy. The editor above writes the changed
          lines for you.
        </p>
      </section>
    </>
  );
}
