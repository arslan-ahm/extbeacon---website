declare module '*.mdx' {
  import type { MDXContent } from 'mdx/types';
  import type { PostFrontmatter } from '~/lib/posts';

  export const frontmatter: PostFrontmatter;
  const component: MDXContent;
  export default component;
}
