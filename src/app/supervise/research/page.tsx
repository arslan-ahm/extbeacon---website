import Link from 'next/link';
import styles from '~/components/admin/admin.module.css';
import { DeleteForm } from '~/components/admin/delete-form';
import { flashFrom, Notice } from '~/components/admin/notice';
import { researchPage } from '~/content/research';
import { deleteResearchAction } from '~/lib/admin/actions';
import { requireAdmin } from '~/lib/admin/guard.server';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listResearch } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Research' };

type Params = { saved?: string; deleted?: string; error?: string };

export default async function ResearchAdmin({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const connected = isDatabaseConfigured();
  const rows = connected
    ? (await listResearch()).map(record => ({
        id: record.id,
        title: record.data.title,
        meta: record.data.meta,
        published: record.data.published,
        slug: record.data.slug,
      }))
    : researchPage.chapters.map(chapter => ({
        id: null,
        title: chapter.title,
        meta: chapter.meta,
        published: true,
        slug: chapter.id,
      }));
  const flash = flashFrom(params);

  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <h1 className={styles.title}>Research</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>
            The topics shown on the research page, in order.
          </p>
        </div>
        {connected && (
          <Link href="/supervise/research/new" className={styles.button}>
            New topic
          </Link>
        )}
      </div>
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Heading</th>
              <th scope="col">Label</th>
              <th scope="col">Status</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id ?? row.slug}>
                <td>
                  {row.id ? (
                    <Link className={styles.link} href={`/supervise/research/${row.id}`}>
                      {row.title}
                    </Link>
                  ) : (
                    row.title
                  )}
                </td>
                <td className={styles.muted}>{row.meta}</td>
                <td>{row.published ? 'Published' : 'Draft'}</td>
                <td>
                  {row.id ? (
                    <div className={styles.actions}>
                      <Link
                        className={styles.buttonGhost}
                        href={`/supervise/research/${row.id}`}
                      >
                        Edit
                      </Link>
                      <DeleteForm
                        action={deleteResearchAction}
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
    </>
  );
}
