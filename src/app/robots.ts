import type { MetadataRoute } from 'next';
import { config } from '~/config';
import { AI_SEARCH_BOTS, AI_TRAINING_BOTS } from '~/lib/ai-bots';

/** The admin panel and its live preview are never for crawlers */
const PRIVATE_PATHS = ['/supervise', '/preview/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_SEARCH_BOTS, allow: '/', disallow: PRIVATE_PATHS },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${config.url}/sitemap.xml`,
  };
}
