import { ImageResponse } from 'next/og';

// 32×32 파비콘 — Next.js가 자동으로 /favicon.ico 로 서빙
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: 'linear-gradient(135deg, #312e81, #4338ca)',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            color: 'white',
            fontSize: 20,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-1px',
          }}
        >
          L
        </span>
      </div>
    ),
    { ...size }
  );
}
