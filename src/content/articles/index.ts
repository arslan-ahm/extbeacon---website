import type { MDXContent } from 'mdx/types';
import type { PostFrontmatter } from '~/lib/posts';

export interface ArticleModule {
  default: MDXContent;
  frontmatter: PostFrontmatter;
}

/**
 * Every published article, keyed by slug. Add one line per `<slug>.mdx` file:
 *
 *   'my-first-article': () => import('./my-first-article.mdx'),
 *
 * Explicit imports keep the bundler from scanning this folder, and a unit test
 * (src/lib/posts.test.ts) fails if this list and the .mdx files drift apart.
 */
export const articles: Record<string, () => Promise<ArticleModule>> = {};
