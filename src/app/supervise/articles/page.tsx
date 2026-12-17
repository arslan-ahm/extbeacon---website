import Link from 'next/link';
import styles from '~/components/admin/admin.module.css';
import { DeleteForm } from '~/components/admin/delete-form';
import { flashFrom, Notice } from '~/components/admin/notice';
import { deleteArticleAction } from '~/lib/admin/actions';
import { requireAdmin } from '~/lib/admin/guard.server';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listArticles } from '~/lib/content/store.server';
import { getPosts } from '~/lib/posts.server';
import { formatDate } from '~/utils/date';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

interface Row {
  id: string | null;
  title: string;
  slug: string;
  date: string;
  published: boolean;
  featured: boolean;
}

export const metadata = { title: 'Blog' };

type Params = { saved?: string; deleted?: string; error?: string };

export default async function ArticlesAdmin({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const connected = isDatabaseConfigured();
  const rows = connected ? await fromDatabase() : await fromBuiltIn();
  const flash = flashFrom(params);

  return (
    <>
      <div className={styles.toolbar}>
        <div>
          <h1 className={styles.title}>Blog</h1>
          <p className={styles.subtitle} style={{ margin: 0 }}>
            {rows.length} article{rows.length === 1 ? '' : 's'}
            {!connected &&
              ' built into the site (read-only until the database is connected)'}
          </p>
        </div>
        {connected && (
          <Link href="/supervise/articles/new" className={styles.button}>
            New article
          </Link>
        )}
      </div>
      {flash && <Notice tone={flash.tone}>{flash.text}</Notice>}
      <ArticleTable rows={rows} connected={connected} />
    </>
  );
}

function ArticleTable({ rows, connected }: { rows: Row[]; connected: boolean }) {
  if (rows.length === 0) {
    return (
      <p className={styles.muted}>
        No articles yet. {connected && 'Write the first one above.'}
      </p>
    );
  }
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Address</th>
            <th scope="col">Date</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id ?? row.slug}>
              <td>
                {row.id ? (
                  <Link className={styles.link} href={`/supervise/articles/${row.id}`}>
                    {row.title}
                  </Link>
                ) : (
                  row.title
                )}
                {row.featured && <span className={styles.muted}> · Featured</span>}
              </td>
              <td className={styles.muted}>/articles/{row.slug}</td>
              <td className={styles.muted}>{formatDate(row.date)}</td>
              <td>{row.published ? 'Published' : 'Draft'}</td>
              <td>
                {row.id ? (
                  <div className={styles.actions}>
                    <Link
                      className={styles.buttonGhost}
                      href={`/supervise/articles/${row.id}`}
                    >
                      Edit
                    </Link>
                    <DeleteForm
                      action={deleteArticleAction}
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
  );
}

async function fromDatabase(): Promise<Row[]> {
  const records = await listArticles();
  return records.map(record => ({
    id: record.id,
    title: record.data.title,
    slug: record.data.slug,
    date: record.data.publishedOn,
    published: record.data.published,
    featured: record.data.featured,
  }));
}

async function fromBuiltIn(): Promise<Row[]> {
  const { posts, featured } = await getPosts();
  return (featured ? [featured, ...posts] : posts).map(post => ({
    id: null,
    title: post.frontmatter.title,
    slug: post.slug,
    date: post.frontmatter.date,
    published: true,
    featured: Boolean(post.frontmatter.featured),
  }));
}
