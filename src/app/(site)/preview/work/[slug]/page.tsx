import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '~/components/footer';
import { projects } from '~/content/work';
import { ClosingChapter } from '~/features/sections/chapters';
import { ProjectPreview } from '~/features/work/project-preview';
import { currentAdmin } from '~/lib/admin/guard.server';
import { nextProject } from '~/lib/work';

// Depends on who is signed in, so it is never prerendered or cached
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Preview',
  robots: { index: false, follow: false },
};

/**
 * The admin's live preview of a project page: the real page, with the editor's unsaved
 * changes laid over it. Only a signed-in admin can open it; everyone else gets a 404.
 */
export default async function PreviewProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!(await currentAdmin())) notFound();
  const { slug } = await params;
  const project = projects.find(entry => entry.slug === slug);
  if (!project) notFound();

  return (
    <ProjectPreview
      base={project}
      next={nextProject(projects, slug)}
      tail={
        <>
          <ClosingChapter />
          <Footer />
        </>
      }
    />
  );
}
