import type { MetadataRoute } from 'next';
import { config } from '~/config';
import { AI_SEARCH_BOTS, AI_TRAINING_BOTS } from '~/lib/ai-bots';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/supervise'] },
      { userAgent: AI_SEARCH_BOTS, allow: '/' },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${config.url}/sitemap.xml`,
  };
}
