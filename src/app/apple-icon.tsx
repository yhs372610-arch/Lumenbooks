import { ImageResponse } from 'next/og';

// 180×180 Apple Touch Icon — iOS 홈 화면 등에 사용
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          background: 'linear-gradient(135deg, #1e1b4b, #312e81, #4338ca)',
          borderRadius: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 빛 글로우 */}
        <div
          style={{
            position: 'absolute',
            width: 100,
            height: 100,
            background: 'rgba(165,180,252,0.15)',
            borderRadius: '50%',
            filter: 'blur(30px)',
          }}
        />
        <span
          style={{
            color: 'white',
            fontSize: 100,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-4px',
          }}
        >
          L
        </span>
      </div>
    ),
    { ...size }
  );
}
