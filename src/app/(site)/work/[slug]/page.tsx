import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Footer } from '~/components/footer';
import { JsonLd } from '~/components/json-ld';
import { config } from '~/config';
import { projects } from '~/content/work';
import { ClosingChapter } from '~/features/sections/chapters';
import { ProjectView } from '~/features/work/project-view';
import { nextProject, projectScreens } from '~/lib/work';
import { pageMetadata } from '~/utils/meta';

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

// Only projects listed in src/content/work are served; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(project => ({ slug: project.slug }));
}

const findProject = (slug: string) => projects.find(project => project.slug === slug);

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = findProject((await params).slug);
  if (!project) return {};
  const first = projectScreens(project)[0];

  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
    ...(project.sample ? { noindex: true } : {}),
    ...(first ? { ogImage: first.screen.image.src } : {}),
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = findProject((await params).slug);
  if (!project) notFound();

  const next = nextProject(projects, project.slug);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    dateCreated: String(project.year),
    url: `${config.url}/work/${project.slug}`,
    creator: { '@type': 'Organization', name: config.name, url: config.url },
    ...(project.url ? { sameAs: project.url } : {}),
  };

  return (
    <ProjectView
      project={project}
      next={next}
      head={<JsonLd data={jsonLd} />}
      tail={
        <>
          <ClosingChapter />
          <Footer />
        </>
      }
    />
  );
}
