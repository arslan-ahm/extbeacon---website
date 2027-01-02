import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import { FALLBACK_SITE_URL, resolveSiteUrl } from './src/lib/site-url';

// One resolved address, inlined into the server and client bundles alike
const siteUrl = resolveSiteUrl(process.env);
if (process.env.NODE_ENV === 'production' && siteUrl === FALLBACK_SITE_URL) {
  console.warn(
    `[seo] Using ${FALLBACK_SITE_URL} as the site URL. Set NEXT_PUBLIC_SITE_URL to the address this site is served from.`
  );
}

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Content Security Policy. The site is statically prerendered, so scripts can't carry
 * per-request nonces; inline scripts (Next's RSC payload and the theme script) are allowed.
 * three.js may create textures from blob: and data: URLs. No WebAssembly is used,
 * so 'wasm-unsafe-eval' is not allowed.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self' blob: data:${isDev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "frame-src 'self' https://www.youtube-nocookie.com https://codesandbox.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

/** The admin shows a live preview of a page in a frame. Only the site itself may frame it. */
const previewSecurityHeaders = securityHeaders.map(header => {
  if (header.key === 'Content-Security-Policy') {
    return {
      ...header,
      value: header.value.replace("frame-ancestors 'none'", "frame-ancestors 'self'"),
    };
  }
  if (header.key === 'X-Frame-Options') return { ...header, value: 'SAMEORIGIN' };
  return header;
});

const shortCache = [
  { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
];

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_SITE_URL: siteUrl },
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactCompiler: false,
  poweredByHeader: false,
  // The Studio page is now About; keep old links working
  async redirects() {
    return [
      { source: '/studio', destination: '/about', permanent: true },
      // ExtBeacon does not offer project work, so the old Services page now shows its projects
      { source: '/services', destination: '/work', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/((?!preview).*)', headers: securityHeaders },
      { source: '/preview/:path*', headers: previewSecurityHeaders },
      // Fingerprint-free static files: cache, but allow updates within a day
      { source: '/work/:path*', headers: shortCache },
      {
        source: '/:file(favicon.ico|favicon.svg|icon-256.png|icon-512.png|shortcut.png)',
        headers: shortCache,
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-frontmatter', 'remark-mdx-frontmatter'],
    rehypePlugins: [
      ['rehype-img-size', { dir: 'public' }],
      'rehype-slug',
      '@mapbox/rehype-prism',
    ],
  },
});

export default withMDX(nextConfig);
