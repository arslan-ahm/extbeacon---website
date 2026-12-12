import { ImageResponse } from 'next/og';
import { config } from '~/config';

export const alt = `${config.name}: ${config.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Default social preview image. Phase 2 replaces this with final brand artwork.
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        background: '#111111',
        color: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 999,
            background: '#22d3ee',
            boxShadow: '0 0 0 14px rgba(34,211,238,0.18)',
          }}
        />
        <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -2 }}>
          {config.name}
        </div>
      </div>
      <div style={{ marginTop: 32, fontSize: 40, color: 'rgba(255,255,255,0.7)' }}>
        {config.disciplines.join(' · ')}
      </div>
    </div>,
    size
  );
}
