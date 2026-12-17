import { notFound } from 'next/navigation';
import styles from '~/components/admin/admin.module.css';
import { ProjectForm } from '~/components/admin/project-form';
import { requireAdmin } from '~/lib/admin/guard.server';
import { UUID } from '~/lib/admin/ids';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { getProject } from '~/lib/content/store.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export const metadata = { title: 'Edit project' };

export default async function EditProjectPage({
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
        <h1 className={styles.title}>New project</h1>
        <ProjectForm id={null} connected={connected} />
      </>
    );
  }
  if (!UUID.test(id) || !connected) notFound();

  const record = await getProject(id);
  if (!record) notFound();

  return (
    <>
      <h1 className={styles.title}>{record.data.title}</h1>
      <p className={styles.subtitle}>
        Screen images for the Work page are still set in the code. This saves the text and
        listing.
      </p>
      <ProjectForm id={record.id} data={record.data} connected />
    </>
  );
}
