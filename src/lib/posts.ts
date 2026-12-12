import { sortBy } from '~/utils/sort';

export interface PostFrontmatter {
  title: string;
  abstract: string;
  date: string;
  banner?: string;
  featured?: boolean;
}

export interface PostSummary {
  slug: string;
  timecode: string;
  frontmatter: PostFrontmatter;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Lowercase kebab-case only, so a slug can never contain a path segment. */
export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug);
}

/** Newest first; the first featured post is split out. */
export function splitFeatured(posts: PostSummary[]) {
  const sorted = sortBy(posts, post => post.frontmatter.date, 'desc');
  const featured = sorted.find(post => post.frontmatter.featured);
  return {
    featured,
    posts: sorted.filter(post => post.slug !== featured?.slug),
  };
}
