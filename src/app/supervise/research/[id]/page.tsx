import { notFound } from 'next/navigation';
import styles from '~/components/admin/admin.module.css';
import { ResearchForm } from '~/components/admin/research-form';
import { requireAdmin } from '~/lib/admin/guard.server';
import { UUID } from '~/lib/admin/ids';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { getResearch } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Edit research topic' };

export default async function EditResearchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const connected = isDatabaseConfigured();

  if (id === 'new') {
    return (
      <>
        <h1 className={styles.title}>New topic</h1>
        <ResearchForm id={null} connected={connected} />
      </>
    );
  }
  if (!UUID.test(id) || !connected) notFound();

  const record = await getResearch(id);
  if (!record) notFound();

  return (
    <>
      <h1 className={styles.title}>{record.data.title}</h1>
      <ResearchForm id={record.id} data={record.data} connected />
    </>
  );
}
