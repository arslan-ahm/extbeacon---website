import type { MetadataRoute } from 'next';
import { themeColorMeta } from '~/components/theme-provider';
import { config } from '~/config';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: config.name,
    short_name: config.name,
    description: config.tagline,
    start_url: '/',
    display: 'standalone',
    background_color: themeColorMeta.dark,
    theme_color: themeColorMeta.dark,
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
