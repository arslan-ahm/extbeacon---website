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
  KIND_LABEL,
  kindOf,
  type ProjectRow,
  parseFilters,
} from '~/lib/admin/projects-view';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listProjects } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Work' };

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
    platforms: project.platforms,
    liveUrl: project.url ?? project.links?.web,
  }));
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
  const ours = rows.filter(row => row.kind === 'product').length;
  const flash = flashFrom(params);

  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <h1 className={styles.title}>Work</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>
            {rows.length} project{rows.length === 1 ? '' : 's'}: {ours} of our own,{' '}
            {rows.length - ours} for clients.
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
          These projects are built into the site. Open one to see its details and where to
          change it. Connect the database to add and edit projects here.
        </Notice>
      )}
      {connected && (
        <Notice tone="info">
          The Work page on the site shows the projects built into it. Those are tagged
          "Built into the site" and are changed in the code. Projects saved here show on
          the site once it is switched to read from the database.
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
              placeholder="Search by name, client or platform"
              aria-label="Search projects"
              maxLength={80}
            />
            <select
              className={`${styles.select} ${styles.filterSelect}`}
              name="kind"
              defaultValue={filters.kind}
              aria-label="Type"
            >
              <option value="all">All types</option>
              <option value="product">{KIND_LABEL.product}</option>
              <option value="client">{KIND_LABEL.client}</option>
            </select>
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
          <div className={styles.tableWrap}>
            <table className={`${styles.table} ${styles.tableResponsive}`}>
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col" className={styles.hideSmall}>
                    Client
                  </th>
                  <th scope="col" className={styles.hideSmall}>
                    Year
                  </th>
                  <th scope="col" className={styles.hideSmall}>
                    Platforms
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map(row => (
                  <ProjectTableRow
                    key={row.id ?? row.slug}
                    row={row}
                    tagBuiltIn={connected}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function ProjectTableRow({ row, tagBuiltIn }: { row: ProjectRow; tagBuiltIn: boolean }) {
  const detailHref = `/supervise/projects/${row.id ?? row.slug}`;
  return (
    <tr>
      <td>
        <Link className={styles.link} href={detailHref}>
          {row.title}
        </Link>
        <span className={styles.rowSub}>/work/{row.slug}</span>
        <div className={styles.tags}>
          <span
            className={`${styles.tag} ${row.kind === 'product' ? styles.tagProduct : ''}`}
          >
            {KIND_LABEL[row.kind]}
          </span>
          {row.sample && (
            <span className={`${styles.tag} ${styles.tagSample}`}>Sample</span>
          )}
          {tagBuiltIn && !row.id && (
            <span className={styles.tag}>Built into the site</span>
          )}
        </div>
      </td>
      <td className={`${styles.muted} ${styles.hideSmall}`}>{row.client}</td>
      <td className={`${styles.muted} ${styles.hideSmall}`}>{row.year}</td>
      <td className={`${styles.muted} ${styles.hideSmall}`}>
        {row.platforms.join(', ')}
      </td>
      <td>{row.published ? 'Published' : 'Draft'}</td>
      <td>
        <div className={styles.actions}>
          <Link className={styles.buttonGhost} href={detailHref}>
            {row.id ? 'Edit' : 'Details'}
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
      </td>
    </tr>
  );
}
