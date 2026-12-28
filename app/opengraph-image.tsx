// app/opengraph-image.tsx
// Dynamically generated OG image. 1200×630, matches the brand.

import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '80px',
          background: '#0e3b2e',
          color: '#e9f4ee',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px' }}>
          <span style={{ fontSize: '96px', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Sa&apos;a
          </span>
          <span style={{ fontSize: '64px', color: '#f3b940' }}>صاع</span>
        </div>
        <p style={{ fontSize: '40px', color: '#a4c2b3', marginTop: '24px', maxWidth: '900px' }}>
          Work out the Zakatul Fitr your household owes, and see every step of the sum.
        </p>
        <p style={{ fontSize: '24px', color: '#f3b940', marginTop: '40px' }}>
          Ramadan 1448 · 2027
        </p>
      </div>
    ),
    { ...size },
  );
}