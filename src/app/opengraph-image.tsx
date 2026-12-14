import { ImageResponse } from 'next/og';
import { ORB_CELL, ORB_RADIUS, orbCells } from '~/components/logo/orb-cells';
import { brand } from '~/components/theme-provider/theme';
import { config } from '~/config';

export const alt = `${config.name}: Made to stand out.`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const ORB = 260;
const k = ORB / 100;

/** Social preview: the Pixel Orb, the wordmark and the tagline on Ink. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 80,
        padding: '0 110px',
        background: brand.ink,
        color: brand.porcelain,
      }}
    >
      <div style={{ position: 'relative', width: ORB, height: ORB, display: 'flex' }}>
        {orbCells.map(cell => (
          <div
            key={`${cell.row}-${cell.col}`}
            style={{
              position: 'absolute',
              left: cell.x * k,
              top: cell.y * k,
              width: ORB_CELL * k,
              height: ORB_CELL * k,
              borderRadius: ORB_RADIUS * k,
              background: cell.accent ? brand.ember : brand.porcelain,
            }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -3 }}>
          {config.name}
        </div>
        <div style={{ marginTop: 16, fontSize: 44, color: brand.stone }}>
          Made to stand out.
        </div>
      </div>
    </div>,
    size
  );
}
