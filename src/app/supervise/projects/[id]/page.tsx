import { notFound } from 'next/navigation';
import styles from '~/components/admin/admin.module.css';
import { BuiltInProject } from '~/components/admin/built-in-project';
import { ProjectForm } from '~/components/admin/project-form';
import { projects as builtInProjects } from '~/content/work';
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
  // A project written in the site's code is shown read-only, found by its slug
  if (!UUID.test(id)) {
    const builtIn = builtInProjects.find(project => project.slug === id);
    if (builtIn) return <BuiltInProject project={builtIn} />;
    notFound();
  }
  if (!connected) notFound();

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
