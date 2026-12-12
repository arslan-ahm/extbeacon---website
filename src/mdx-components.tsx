import type { MDXComponents } from 'mdx/types';
import { postMarkdown } from '~/layouts/post';

// Required by @next/mdx. Article pages also pass these explicitly.
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...(postMarkdown as MDXComponents), ...components };
}
