/**
 * Captures are statically imported files (/_next/static/...). Ask Next's image
 * optimizer for a smaller, modern-format copy: a 2560px PNG would cost ~16 MB of GPU
 * memory and a long download on a weak phone. Other URLs are used as they are.
 */
export function screenTextureUrl(src: string, tier: string): string {
  if (!src.startsWith('/_next/static/')) return src;
  const width = tier === 'high' ? 1920 : 1080;
  // Next only serves its default quality (75) unless next.config lists more
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}
