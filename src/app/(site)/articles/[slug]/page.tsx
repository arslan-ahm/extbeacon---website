import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '~/components/json-ld';
import { Post, postMarkdown } from '~/layouts/post';
import {
  getDatabaseArticle,
  getPost,
  getPostContent,
  getPostSlugs,
} from '~/lib/posts.server';
import { blogPostingJsonLd } from '~/lib/schema';
import { pageMetadata } from '~/utils/meta';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Articles added in the admin are served on demand; anything unknown is a 404.
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getPostSlugs()).map(slug => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return pageMetadata({
    title: post.frontmatter.title,
    description: post.frontmatter.abstract,
    path: `/articles/${slug}`,
    absoluteTitle: true,
    publishedTime: post.frontmatter.date,
    // Use the article banner when it has one; otherwise the site-wide OG image applies
    ...(post.frontmatter.banner ? { ogImage: post.frontmatter.banner } : {}),
  });
}

/** Paragraphs from a database article: a blank line starts a new paragraph. */
function DatabaseBody({ body }: { body: string }) {
  const P = postMarkdown.p;
  return (
    body
      .split(/\n\s*\n/)
      .map(paragraph => paragraph.trim())
      .filter(Boolean)
      // biome-ignore lint/suspicious/noArrayIndexKey: a static list, rendered once and never reordered
      .map((paragraph, index) => <P key={index}>{paragraph}</P>)
  );
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const databaseArticle = await getDatabaseArticle(slug);
  const Content = databaseArticle ? null : await getPostContent(slug);
  if (!databaseArticle && !Content) notFound();

  return (
    <>
      <JsonLd
        data={blogPostingJsonLd({
          slug,
          title: post.frontmatter.title,
          abstract: post.frontmatter.abstract,
          date: post.frontmatter.date,
          banner: post.frontmatter.banner,
        })}
      />
      <Post {...post.frontmatter} timecode={post.timecode}>
        {databaseArticle ? (
          <DatabaseBody body={databaseArticle.data.body} />
        ) : (
          Content && <Content components={postMarkdown} />
        )}
      </Post>
    </>
  );
}
