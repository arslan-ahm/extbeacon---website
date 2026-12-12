import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Post, postMarkdown } from '~/layouts/post';
import { getPost, getPostContent, getPostSlugs } from '~/lib/posts.server';
import { pageMetadata } from '~/utils/meta';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

// Only articles that exist at build time are served; anything else is a 404.
export const dynamicParams = false;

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
    // Use the article banner when it has one; otherwise the site-wide OG image applies
    ...(post.frontmatter.banner ? { ogImage: post.frontmatter.banner } : {}),
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [post, Content] = await Promise.all([getPost(slug), getPostContent(slug)]);
  if (!post || !Content) notFound();

  return (
    <Post {...post.frontmatter} timecode={post.timecode}>
      <Content components={postMarkdown} />
    </Post>
  );
}
