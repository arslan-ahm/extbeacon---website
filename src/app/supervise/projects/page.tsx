import Image from 'next/image';
import Link from 'next/link';
import styles from '~/components/admin/admin.module.css';
import { DeleteForm } from '~/components/admin/delete-form';
import { flashFrom, Notice } from '~/components/admin/notice';
import { config } from '~/config';
import { projects as builtInProjects } from '~/content/work';
import { deleteProjectAction } from '~/lib/admin/actions';
import { requireAdmin } from '~/lib/admin/guard.server';
import {
  filterRows,
  isFiltered,
  isSampleSlug,
  kindOf,
  type ProjectRow,
  parseFilters,
} from '~/lib/admin/projects-view';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listProjects } from '~/lib/content/store.server';
import { projectScreens } from '~/lib/work';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Projects' };

type Params = {
  saved?: string;
  deleted?: string;
  error?: string;
  q?: string;
  status?: string;
  kind?: string;
};

export default async function ProjectsAdmin({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const connected = isDatabaseConfigured();
  const owner = config.name;

  const builtInRows: ProjectRow[] = builtInProjects.map(project => ({
    id: null,
    slug: project.slug,
    title: project.title,
    client: project.client,
    year: project.year,
    published: true,
    kind: kindOf(project.client, owner),
    sample: project.sample,
    summary: project.summary,
    platforms: project.platforms,
    liveUrl: project.url ?? project.links?.web,
  }));
  // The first screen of each built-in project, for its card
  const thumbs = new Map(
    builtInProjects.map(project => [project.slug, projectScreens(project)[0]?.screen])
  );
  const savedRows: ProjectRow[] = connected
    ? (await listProjects()).map(record => ({
        id: record.id,
        slug: record.data.slug,
        title: record.data.title,
        client: record.data.client,
        year: record.data.year,
        published: record.data.published,
        kind: kindOf(record.data.client, owner),
        sample: isSampleSlug(record.data.slug),
        summary: record.data.summary,
        platforms: record.data.platforms,
        liveUrl: record.data.url || undefined,
      }))
    : [];
  // The public Work page shows the built-in projects, so they are listed here too
  // (a saved project with the same address wins)
  const savedSlugs = new Set(savedRows.map(row => row.slug));
  const rows: ProjectRow[] = [
    ...savedRows,
    ...builtInRows.filter(row => !savedSlugs.has(row.slug)),
  ];

  const filters = parseFilters(params);
  const shown = filterRows(rows, filters);
  const filtered = isFiltered(filters);
  const samples = rows.filter(row => row.sample).length;
  const flash = flashFrom(params);

  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>
            {rows.length} project{rows.length === 1 ? '' : 's'}
            {samples > 0
              ? `, ${samples} still placeholder${samples === 1 ? '' : 's'}`
              : ''}
            .
          </p>
        </div>
        {connected && (
          <Link href="/supervise/projects/new" className={styles.button}>
            New project
          </Link>
        )}
      </div>

      {!connected && (
        <Notice tone="info">
          These projects are built into the site. Open one to edit it and watch the real
          page change as you type. Connect the database to add and edit projects here.
        </Notice>
      )}
      {connected && (
        <Notice tone="info">
          The Projects page on the site shows the projects built into it. Those are tagged
          "Built into the site" and are edited with the live preview. Projects saved here
          show on the site once it is switched to read from the database.
        </Notice>
      )}
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}

      {rows.length > 0 && (
        <search>
          <form method="get" className={styles.filters} aria-label="Filter projects">
            <input
              className={`${styles.input} ${styles.filterSearch}`}
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search by name or platform"
              aria-label="Search projects"
              maxLength={80}
            />
            <select
              className={`${styles.select} ${styles.filterSelect}`}
              name="status"
              defaultValue={filters.status}
              aria-label="Status"
            >
              <option value="all">Any status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button type="submit" className={styles.button}>
              Filter
            </button>
            {filtered && (
              <Link href="/supervise/projects" className={styles.buttonGhost}>
                Clear
              </Link>
            )}
          </form>
        </search>
      )}

      {rows.length === 0 ? (
        <div className={styles.emptyBox}>
          <p>No projects yet.</p>
          {connected && (
            <Link href="/supervise/projects/new" className={styles.button}>
              Add the first project
            </Link>
          )}
        </div>
      ) : shown.length === 0 ? (
        <div className={styles.emptyBox}>
          <p>No project matches these filters.</p>
          <Link href="/supervise/projects" className={styles.buttonGhost}>
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          {filtered && (
            <p className={styles.resultCount} aria-live="polite">
              Showing {shown.length} of {rows.length}
            </p>
          )}
          <ul className={styles.cards}>
            {shown.map(row => (
              <ProjectCard
                key={row.id ?? row.slug}
                row={row}
                thumb={thumbs.get(row.slug)}
                tagBuiltIn={connected}
              />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

type Thumb = ReturnType<typeof projectScreens>[number]['screen'] | undefined;

function ProjectCard({
  row,
  thumb,
  tagBuiltIn,
}: {
  row: ProjectRow;
  thumb: Thumb;
  tagBuiltIn: boolean;
}) {
  const detailHref = `/supervise/projects/${row.id ?? row.slug}`;
  return (
    <li className={styles.projectCard}>
      <Link
        href={detailHref}
        className={styles.cardThumb}
        aria-label={`${row.id ? 'Edit' : 'Open'} ${row.title}`}
      >
        {thumb ? (
          <Image
            src={thumb.image.src}
            width={thumb.image.width}
            height={thumb.image.height}
            sizes="(max-width: 700px) 90vw, 360px"
            alt=""
          />
        ) : (
          <span className={styles.cardInitial} aria-hidden>
            {row.title.slice(0, 1).toUpperCase()}
          </span>
        )}
      </Link>
      <div className={styles.cardBody}>
        <div>
          <h2 className={styles.cardTitle}>
            <Link className={styles.link} href={detailHref}>
              {row.title}
            </Link>
          </h2>
          <span className={styles.rowSub}>
            /work/{row.slug}, {row.year}
          </span>
        </div>
        {row.summary && <p className={styles.cardSummary}>{row.summary}</p>}
        <div className={styles.tags} style={{ marginTop: 0 }}>
          <span className={styles.tag}>{row.published ? 'Published' : 'Draft'}</span>
          {row.platforms.map(platform => (
            <span key={platform} className={styles.tag}>
              {platform}
            </span>
          ))}
          {row.sample && (
            <span className={`${styles.tag} ${styles.tagSample}`}>Sample</span>
          )}
          {tagBuiltIn && !row.id && (
            <span className={styles.tag}>Built into the site</span>
          )}
        </div>
        <div className={styles.actions}>
          <Link className={styles.button} href={detailHref}>
            {row.id ? 'Edit' : 'Edit and preview'}
          </Link>
          {row.published && (
            <Link
              className={styles.buttonGhost}
              href={`/work/${row.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on site
            </Link>
          )}
          {row.liveUrl && (
            <a
              className={styles.buttonGhost}
              href={row.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Live site
            </a>
          )}
          {row.id && (
            <DeleteForm action={deleteProjectAction} id={row.id} title={row.title} />
          )}
        </div>
      </div>
    </li>
  );
}
