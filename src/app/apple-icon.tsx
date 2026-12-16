import { ImageResponse } from 'next/og';
import { ORB_CELL, ORB_RADIUS, orbCells } from '~/components/logo/orb-cells';
import { brand } from '~/components/theme-provider/theme';

// Square PNG: the touch icon for Apple devices and the logo used in the Organization schema
export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

const ORB = 320;
const k = ORB / 100;

/** The Pixel Orb on Ink, centred in a square tile. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: brand.ink,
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
    </div>,
    size
  );
}
