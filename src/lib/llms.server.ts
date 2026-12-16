import 'server-only';
import { projects } from '~/content/work';
import { homeMeta, processSection, servicesSection } from '~/features/home/content';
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

  return {
    summary: homeMeta.description,
    services: servicesSection.items.map(item => ({
      id: item.id,
      title: item.title,
      description: item.description,
      points: item.points,
    })),
    process: processSection.steps,
    pages: [
      { title: 'Home', path: '/', description: homeMeta.description },
      {
        title: 'Services',
        path: '/services',
        description: 'The websites, apps, software and 3D work ExtBeacon builds.',
      },
      {
        title: 'Research',
        path: '/research',
        description:
          'How ExtBeacon researches users, performance and the market before building.',
      },
      {
        title: 'About',
        path: '/about',
        description: 'The ExtBeacon design and development team.',
      },
      {
        title: 'Contact',
        path: '/contact',
        description: 'Start a project with ExtBeacon.',
      },
      ...(projects.length
        ? [
            {
              title: 'Work',
              path: '/work',
              description: 'Selected websites and apps ExtBeacon has built.',
            },
          ]
        : []),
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
