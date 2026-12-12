import type { MetadataRoute } from 'next';
import { config } from '~/config';
import { getPosts } from '~/lib/posts.server';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, featured } = await getPosts();
  const articles = [...(featured ? [featured] : []), ...posts];

  return [
    { url: config.url, changeFrequency: 'monthly', priority: 1 },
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
