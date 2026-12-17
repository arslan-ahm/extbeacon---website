import type { MDXContent } from 'mdx/types';
import type { PostFrontmatter } from '~/lib/posts';

export interface ArticleModule {
  default: MDXContent;
  frontmatter: PostFrontmatter;
}

/**
 * Every published article, keyed by slug. Add one line per `<slug>.mdx` file.
 * Explicit imports keep the bundler from scanning this folder, and a unit test
 * (src/lib/posts.test.ts) fails if this list and the .mdx files drift apart.
 *
 * SAMPLE CONTENT: the four below are placeholders (src/content/SAMPLE-CONTENT.md).
 */
export const articles: Record<string, () => Promise<ArticleModule>> = {
  'why-your-site-feels-slow': () => import('./why-your-site-feels-slow.mdx'),
  'designing-for-the-people-who-use-it': () =>
    import('./designing-for-the-people-who-use-it.mdx'),
  'what-we-measure-on-every-build': () => import('./what-we-measure-on-every-build.mdx'),
  'from-prototype-to-production': () => import('./from-prototype-to-production.mdx'),
};
