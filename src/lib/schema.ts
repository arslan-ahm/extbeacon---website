import { config } from '~/config';
import { homeMeta } from '~/features/home/content';

/**
 * schema.org JSON-LD builders. Only facts the site already states are emitted:
 * no ratings, reviews, prices, founders or dates the owner has not provided.
 */

export const ORG_ID = `${config.url}/#organization`;
export const WEBSITE_ID = `${config.url}/#website`;

/** Square PNG logo for the Organization schema (Google needs a raster image). */
export const LOGO_URL = `${config.url}/apple-icon`;

type JsonLdObject = Record<string, unknown>;

/** Serialises JSON-LD for an inline <script>. `<` is escaped so no string can close the tag. */
export function serializeJsonLd(data: JsonLdObject): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function organizationJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: config.name,
    url: config.url,
    logo: { '@type': 'ImageObject', url: LOGO_URL },
    description: homeMeta.description,
    email: config.email,
    sameAs: [config.social.linkedin, config.social.github],
  };
}

export function websiteJsonLd(): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: config.name,
    url: config.url,
    inLanguage: 'en-US',
    publisher: { '@id': ORG_ID },
  };
}

export interface BlogPostingInput {
  slug: string;
  title: string;
  abstract: string;
  /** ISO date from the article frontmatter, e.g. 2026-12-31 */
  date: string;
  /** Site-relative (/static/...) or absolute banner URL */
  banner?: string;
}

export function blogPostingJsonLd({
  slug,
  title,
  abstract,
  date,
  banner,
}: BlogPostingInput): JsonLdObject {
  const url = `${config.url}/articles/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: abstract,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    datePublished: date,
    dateModified: date,
    ...(banner ? { image: new URL(banner, config.url).toString() } : {}),
    author: { '@type': 'Organization', name: config.name, url: config.url },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-US',
  };
}

export interface ServiceListInput {
  id: string;
  title: string;
  description: string;
}

/** The services as an ItemList, each linking to its section on the Services page. */
export function servicesItemListJsonLd(items: ServiceListInput[]): JsonLdObject {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'ExtBeacon services',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Service',
        name: item.title,
        description: item.description,
        url: `${config.url}/services#${item.id}`,
        provider: { '@id': ORG_ID },
      },
    })),
  };
}
