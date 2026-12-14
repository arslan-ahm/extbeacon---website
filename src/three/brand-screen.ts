import { CanvasTexture, SRGBColorSpace } from 'three';
import { ORB_ACCENT, ORB_ROWS } from '~/components/logo/orb-cells';
import { brand } from '~/components/theme-provider/theme';

/**
 * ExtBeacon's own brand screen: the Pixel Orb, the wordmark and the tagline on Ink.
 * Shown on a device until a real project screen is assigned to it. It is brand art,
 * not a mock interface, so nothing on the site pretends to be a product it isn't.
 */
export function createBrandScreen(
  width: number,
  height: number,
  options: { label?: string } = {}
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  if (!ctx) return texture;

  const draw = () => {
    const short = Math.min(width, height);
    const portrait = height > width;

    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.42,
      0,
      width * 0.5,
      height * 0.42,
      Math.max(width, height) * 0.75
    );
    glow.addColorStop(0, '#1C1C20');
    glow.addColorStop(1, brand.ink);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const orbSize = short * (portrait ? 0.34 : 0.3);
    const cell = (orbSize * 12) / 100;
    const step = (orbSize * 14) / 100;
    const radius = (orbSize * 3) / 100;
    const orbX = (width - orbSize) / 2;
    const orbY = height * (portrait ? 0.3 : 0.24) - orbSize / 2 + orbSize * 0.08;

    ORB_ROWS.forEach((cols, row) => {
      for (const col of cols) {
        const accent = row === ORB_ACCENT.row && col === ORB_ACCENT.col;
        ctx.fillStyle = accent ? brand.ember : brand.porcelain;
        ctx.beginPath();
        ctx.roundRect(
          orbX + (orbSize * 8) / 100 + col * step,
          orbY + (orbSize * 8) / 100 + row * step,
          cell,
          cell,
          radius
        );
        ctx.fill();
      }
    });

    const family = readBrandFontFamily();
    const titleSize = short * (portrait ? 0.11 : 0.085);
    const textTop = orbY + orbSize + short * 0.09;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = brand.porcelain;
    ctx.font = `600 ${titleSize}px ${family}`;
    ctx.fillText('ExtBeacon', width / 2, textTop + titleSize * 0.8);

    ctx.fillStyle = brand.stone;
    ctx.font = `500 ${titleSize * 0.42}px ${family}`;
    ctx.fillText(
      options.label ?? 'Made to stand out.',
      width / 2,
      textTop + titleSize * 0.8 + titleSize * 0.78
    );
    texture.needsUpdate = true;
  };

  draw();
  // Redraw once the web font is ready so the wordmark is never a fallback face
  document.fonts?.ready.then(draw).catch(() => undefined);
  return texture;
}

/** next/font gives Urbanist a generated family name; read it from the page. */
function readBrandFontFamily(): string {
  const value = getComputedStyle(document.body)
    .getPropertyValue('--font-urbanist')
    .trim();
  return value || 'system-ui, sans-serif';
}
