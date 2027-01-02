import type { Metadata } from 'next';
import { config } from '~/config';

/** The generated 1200x630 card at src/app/opengraph-image.tsx. */
export const DEFAULT_SHARE_IMAGE = '/opengraph-image';
const SHARE_IMAGE_ALT = `${config.name}: Made to stand out.`;

interface PageMetadataOptions {
  title?: string;
  description: string;
  /** Path of this page, e.g. `/contact`. Used for the canonical URL. */
  path: string;
  /** Use the title as-is instead of prefixing the company name. */
  absoluteTitle?: boolean;
  ogImage?: string;
  /** Set for articles: makes the page an Open Graph `article` with its publish date */
  publishedTime?: string;
  /** Keep the page out of search results (placeholder content) */
  noindex?: boolean;
}

/** Consistent per-page SEO metadata: title, description, canonical URL, Open Graph and Twitter. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle,
  ogImage,
  publishedTime,
  noindex,
}: PageMetadataOptions): Metadata {
  const fullTitle =
    absoluteTitle || !title ? (title ?? config.name) : `${config.name} | ${title}`;
  // Every page names its share image. Pages that set their own `openGraph` replace the
  // image from src/app/opengraph-image.tsx, so without this no preview image is emitted.
  const images = ogImage
    ? [{ url: ogImage }]
    : [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630, alt: SHARE_IMAGE_ALT }];

  return {
    title: { absolute: fullTitle },
    description,
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: config.name,
      locale: 'en_US',
      ...(publishedTime ? { type: 'article', publishedTime } : { type: 'website' }),
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      ...(config.twitterHandle ? { site: config.twitterHandle } : {}),
      images,
    },
  };
}
