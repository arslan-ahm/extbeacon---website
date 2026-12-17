import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { type ArticleModule, articles } from '~/content/articles';
import { formatTimecode, readingTime } from '~/utils/timecode';
import { isValidSlug, type PostSummary, splitFeatured } from './posts';

export { isValidSlug };

/** Articles are MDX files in src/content/articles/<slug>.mdx */
export const ARTICLES_DIR = path.join(process.cwd(), 'src', 'content', 'articles');

function loaderFor(slug: string) {
  return isValidSlug(slug) && Object.hasOwn(articles, slug) ? articles[slug] : undefined;
}

export async function getPostSlugs(): Promise<string[]> {
  return Object.keys(articles).filter(isValidSlug);
}

/** The compiled article body, or null for an unknown slug. */
export async function getPostContent(
  slug: string
): Promise<ArticleModule['default'] | null> {
  const load = loaderFor(slug);
  return load ? (await load()).default : null;
}

export async function getPost(slug: string): Promise<PostSummary | null> {
  const load = loaderFor(slug);
  if (!load) return null;

  const [module, text] = await Promise.all([
    load(),
    readFile(path.join(ARTICLES_DIR, `${slug}.mdx`), 'utf8'),
  ]);

  return {
    slug,
    timecode: formatTimecode(readingTime(text)),
    frontmatter: module.frontmatter,
  };
}

export async function getPosts() {
  const slugs = await getPostSlugs();
  const posts = (await Promise.all(slugs.map(getPost))).filter(
    (post): post is PostSummary => post !== null
  );
  return splitFeatured(posts);
}

export async function getPostCount(): Promise<number> {
  return (await getPostSlugs()).length;
}
