import type { Metadata } from 'next';
import { config } from '~/config';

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
}

/** Consistent per-page SEO metadata: title, description, canonical URL, Open Graph and Twitter. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle,
  ogImage,
  publishedTime,
}: PageMetadataOptions): Metadata {
  const fullTitle =
    absoluteTitle || !title ? (title ?? config.name) : `${config.name} | ${title}`;
  const images = ogImage ? [{ url: ogImage }] : undefined;

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: config.name,
      locale: 'en_US',
      ...(publishedTime ? { type: 'article', publishedTime } : { type: 'website' }),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      ...(config.twitterHandle ? { site: config.twitterHandle } : {}),
      ...(images ? { images } : {}),
    },
  };
}
