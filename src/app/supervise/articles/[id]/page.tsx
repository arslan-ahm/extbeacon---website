import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import styles from '~/components/admin/admin.module.css';
import { ArticleForm } from '~/components/admin/article-form';
import { requireAdmin } from '~/lib/admin/guard.server';
import { todayIso, UUID } from '~/lib/admin/ids';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { getArticle } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Edit article' };

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const connected = isDatabaseConfigured();

  if (id === 'new') {
    return (
      <Editor title="New article">
        <ArticleForm id={null} connected={connected} today={todayIso()} />
      </Editor>
    );
  }
  if (!UUID.test(id) || !connected) notFound();

  const record = await getArticle(id);
  if (!record) notFound();

  return (
    <Editor title={record.data.title}>
      <ArticleForm id={record.id} data={record.data} connected today={todayIso()} />
    </Editor>
  );
}

function Editor({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>
        Changes are published to the site as soon as you save.
      </p>
      {children}
    </>
  );
}
