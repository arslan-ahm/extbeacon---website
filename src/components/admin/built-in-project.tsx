import Image from 'next/image';
import Link from 'next/link';
import { config } from '~/config';
import { KIND_LABEL, kindOf } from '~/lib/admin/projects-view';
import { type DeviceKind, type Project, projectScreens } from '~/lib/work';
import styles from './admin.module.css';

const DEVICE_LABEL: Record<DeviceKind, string> = {
  laptop: 'Laptop',
  tablet: 'Tablet',
  phone: 'Phone',
};

const STORES: { key: 'web' | 'ios' | 'android'; label: string }[] = [
  { key: 'web', label: 'Website' },
  { key: 'ios', label: 'App Store' },
  { key: 'android', label: 'Google Play' },
];

/**
 * A read-only view of a project that is written in the site's code. Nothing here can be
 * edited from the admin, so it shows what the site has and where to change it.
 */
export function BuiltInProject({ project }: { project: Project }) {
  const kind = kindOf(project.client, config.name);
  const screens = projectScreens(project);
  const links = project.links ?? {};

  return (
    <>
      <Link href="/supervise/projects" className={styles.backLink}>
        Back to Work
      </Link>
      <div className={styles.detailHead}>
        <div>
          <h1 className={styles.title}>{project.title}</h1>
          <div className={styles.tags}>
            <span
              className={`${styles.tag} ${kind === 'product' ? styles.tagProduct : ''}`}
            >
              {KIND_LABEL[kind]}
            </span>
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

      <section className={styles.section} aria-labelledby="facts-title">
        <h2 id="facts-title" className={styles.sectionTitle}>
          Details
        </h2>
        <dl className={styles.facts}>
          <dt>Summary</dt>
          <dd>{project.summary}</dd>
          <dt>Client</dt>
          <dd>{project.client}</dd>
          <dt>Year</dt>
          <dd>{project.year}</dd>
          <dt>Platforms</dt>
          <dd>{project.platforms.join(', ')}</dd>
          <dt>Services</dt>
          <dd>{project.services.join(', ')}</dd>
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

      <section className={styles.section} aria-labelledby="links-title">
        <h2 id="links-title" className={styles.sectionTitle}>
          Where to get it
        </h2>
        <dl className={styles.facts}>
          {STORES.map(store => {
            const href = links[store.key];
            return [
              <dt key={`${store.key}-t`}>{store.label}</dt>,
              <dd key={`${store.key}-d`}>
                {href ? (
                  <a
                    className={styles.link}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {href}
                  </a>
                ) : (
                  <span className={styles.muted}>Not added yet</span>
                )}
              </dd>,
            ];
          })}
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
          <code>screens</code> folder, then deploy. When the Android or iOS app is
          published, add its store address under <code>links</code> and the platform under{' '}
          <code>platforms</code>.
        </p>
      </section>
    </>
  );
}
