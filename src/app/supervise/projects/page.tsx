import Link from 'next/link';
import styles from '~/components/admin/admin.module.css';
import { DeleteForm } from '~/components/admin/delete-form';
import { flashFrom, Notice } from '~/components/admin/notice';
import { projects as builtInProjects } from '~/content/work';
import { deleteProjectAction } from '~/lib/admin/actions';
import { requireAdmin } from '~/lib/admin/guard.server';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listProjects } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Work' };

type Params = { saved?: string; deleted?: string; error?: string };

interface Row {
  id: string | null;
  title: string;
  client: string;
  year: number;
  published: boolean;
  slug: string;
}

export default async function ProjectsAdmin({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const connected = isDatabaseConfigured();
  const rows: Row[] = connected
    ? (await listProjects()).map(record => ({
        id: record.id,
        title: record.data.title,
        client: record.data.client,
        year: record.data.year,
        published: record.data.published,
        slug: record.data.slug,
      }))
    : builtInProjects.map(project => ({
        id: null,
        title: project.title,
        client: project.client,
        year: project.year,
        published: true,
        slug: project.slug,
      }));
  const flash = flashFrom(params);

  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <h1 className={styles.title}>Work</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>
            {rows.length} project{rows.length === 1 ? '' : 's'}. The Work page on the site
            still shows the projects built into it, until it is switched to read from the
            database.
          </p>
        </div>
        {connected && (
          <Link href="/supervise/projects/new" className={styles.button}>
            New project
          </Link>
        )}
      </div>
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
      {rows.length === 0 ? (
        <p className={styles.muted}>No projects yet.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Client</th>
                <th scope="col">Year</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id ?? row.slug}>
                  <td>
                    {row.id ? (
                      <Link
                        className={styles.link}
                        href={`/supervise/projects/${row.id}`}
                      >
                        {row.title}
                      </Link>
                    ) : (
                      row.title
                    )}
                  </td>
                  <td className={styles.muted}>{row.client}</td>
                  <td className={styles.muted}>{row.year}</td>
                  <td>{row.published ? 'Published' : 'Draft'}</td>
                  <td>
                    {row.id ? (
                      <div className={styles.actions}>
                        <Link
                          className={styles.buttonGhost}
                          href={`/supervise/projects/${row.id}`}
                        >
                          Edit
                        </Link>
                        <DeleteForm
                          action={deleteProjectAction}
                          id={row.id}
                          title={row.title}
                        />
                      </div>
                    ) : (
                      <span className={styles.muted}>Built into the site</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
