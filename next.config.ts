import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Content Security Policy. The site is statically prerendered, so scripts can't carry
 * per-request nonces; inline scripts (Next's RSC payload and the theme script) are allowed.
 * WebGL textures use blob: URLs and the Draco decoder runs WebAssembly in a blob: worker.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ''}`,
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
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
];

const shortCache = [
  { key: 'Cache-Control', value: 'public, max-age=3600, s-maxage=86400' },
];

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  reactCompiler: false,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // Fingerprint-free static files: cache, but allow updates within a day
      { source: '/models/:path*', headers: shortCache },
      { source: '/draco/:path*', headers: shortCache },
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
