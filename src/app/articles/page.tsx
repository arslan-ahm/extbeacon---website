import { Articles } from '~/features/articles/articles';
import { getPosts } from '~/lib/posts.server';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({
  title: 'Articles',
  description: 'Articles and insights from the ExtBeacon team.',
  path: '/articles',
});

export default async function ArticlesPage() {
  const { posts, featured } = await getPosts();
  return <Articles posts={posts} featured={featured} />;
}
