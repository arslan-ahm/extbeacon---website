import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { type ArticleModule, articles } from '~/content/articles';
import { formatTimecode, readingTime } from '~/utils/timecode';
import { isDatabaseConfigured } from './content/database.server';
import { type ArticleRecord, listArticles } from './content/store.server';
import { isValidSlug, type PostSummary, splitFeatured } from './posts';

export { isValidSlug };

/** Articles are MDX files in src/content/articles/<slug>.mdx, or rows in the database */
export const ARTICLES_DIR = path.join(process.cwd(), 'src', 'content', 'articles');

function loaderFor(slug: string) {
  return isValidSlug(slug) && Object.hasOwn(articles, slug) ? articles[slug] : undefined;
}

/** Published database articles; none until the database is connected. */
async function databaseArticles(): Promise<ArticleRecord[]> {
  return isDatabaseConfigured() ? listArticles({ publishedOnly: true }) : [];
}

function summaryFromRecord(record: ArticleRecord): PostSummary {
  const { data } = record;
  return {
    slug: data.slug,
    timecode: formatTimecode(readingTime(data.body)),
    frontmatter: {
      title: data.title,
      abstract: data.abstract,
      date: data.publishedOn,
      ...(data.banner ? { banner: data.banner } : {}),
      ...(data.featured ? { featured: true } : {}),
    },
  };
}

export async function getPostSlugs(): Promise<string[]> {
  const codeSlugs = Object.keys(articles).filter(isValidSlug);
  const dbSlugs = (await databaseArticles()).map(record => record.data.slug);
  return [...new Set([...codeSlugs, ...dbSlugs])];
}

/** The compiled MDX body of a code article, or null (database articles render separately). */
export async function getPostContent(
  slug: string
): Promise<ArticleModule['default'] | null> {
  const load = loaderFor(slug);
  return load ? (await load()).default : null;
}

/** The published database article with this slug, or null. */
export async function getDatabaseArticle(slug: string): Promise<ArticleRecord | null> {
  if (!isDatabaseConfigured() || !isValidSlug(slug)) return null;
  return (await databaseArticles()).find(record => record.data.slug === slug) ?? null;
}

export async function getPost(slug: string): Promise<PostSummary | null> {
  const fromDatabase = await getDatabaseArticle(slug);
  if (fromDatabase) return summaryFromRecord(fromDatabase);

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
  const slugs = Object.keys(articles).filter(isValidSlug);
  const codePosts = (await Promise.all(slugs.map(getPost))).filter(
    (post): post is PostSummary => post !== null
  );
  const databasePosts = (await databaseArticles()).map(summaryFromRecord);
  // A database article replaces a code article with the same slug
  const bySlug = new Map<string, PostSummary>();
  for (const post of [...codePosts, ...databasePosts]) bySlug.set(post.slug, post);
  return splitFeatured([...bySlug.values()]);
}

export async function getPostCount(): Promise<number> {
  return (await getPostSlugs()).length;
}
