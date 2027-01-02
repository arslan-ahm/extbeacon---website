import 'server-only';
import { projects } from '~/content/work';
import { homeMeta } from '~/features/home/content';
import { getPosts } from '~/lib/posts.server';
import type { LlmsInput } from './llms';

/** Everything the llms.txt files say, read from the same content the pages use. */
export async function llmsInput(): Promise<LlmsInput> {
  const { posts, featured } = await getPosts();
  const articles = [...(featured ? [featured] : []), ...posts].map(post => ({
    title: post.frontmatter.title,
    path: `/articles/${post.slug}`,
    abstract: post.frontmatter.abstract,
    date: post.frontmatter.date,
  }));
  // Placeholder projects are not described to AI assistants
  const real = projects.filter(project => !project.sample);

  return {
    summary: homeMeta.description,
    projects: real.map(project => ({
      title: project.title,
      path: `/work/${project.slug}`,
      summary: project.summary,
      platforms: project.platforms,
      liveUrl: project.url ?? project.links?.web,
    })),
    pages: [
      { title: 'Home', path: '/', description: homeMeta.description },
      ...(real.length
        ? [
            {
              title: 'Projects',
              path: '/work',
              description: 'The software ExtBeacon builds and publishes.',
            },
          ]
        : []),
      {
        title: 'Research',
        path: '/research',
        description:
          'How ExtBeacon researches users, performance and the market before building.',
      },
      {
        title: 'About',
        path: '/about',
        description: 'The ExtBeacon team and what it holds to.',
      },
      {
        title: 'Contact',
        path: '/contact',
        description: 'Ask ExtBeacon about a project.',
      },
      ...(articles.length
        ? [
            {
              title: 'Blog',
              path: '/articles',
              description: 'Articles from the ExtBeacon team.',
            },
          ]
        : []),
    ],
    articles,
  };
}
