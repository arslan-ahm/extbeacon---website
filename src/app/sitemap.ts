import type { MetadataRoute } from 'next';
import { config } from '~/config';
import { projects } from '~/content/work';
import { getPosts } from '~/lib/posts.server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, featured } = await getPosts();
  const articles = [...(featured ? [featured] : []), ...posts];
  // Placeholder projects are not offered to search engines
  const listed = projects.filter(project => !project.sample);

  return [
    { url: config.url, changeFrequency: 'monthly', priority: 1 },
    ...(listed.length
      ? [
          {
            url: `${config.url}/work`,
            changeFrequency: 'monthly' as const,
            priority: 0.9,
          },
          ...listed.map(project => ({
            url: `${config.url}/work/${project.slug}`,
            changeFrequency: 'yearly' as const,
            priority: 0.8,
          })),
        ]
      : []),
    { url: `${config.url}/research`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${config.url}/about`, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${config.url}/contact`, changeFrequency: 'yearly', priority: 0.6 },
    ...(articles.length
      ? [
          {
            url: `${config.url}/articles`,
            changeFrequency: 'weekly' as const,
            priority: 0.7,
          },
          ...articles.map(post => ({
            url: `${config.url}/articles/${post.slug}`,
            lastModified: post.frontmatter.date,
            changeFrequency: 'yearly' as const,
            priority: 0.5,
          })),
        ]
      : []),
  ];
}
