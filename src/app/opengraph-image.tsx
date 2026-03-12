import { ImageResponse } from 'next/og';

// 1200×630 OG 이미지 — SNS 공유 시 미리보기 카드
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Lumen Books — AI Book Summaries as Beautiful Slides';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* 배경 장식 원들 */}
        <div
          style={{
            position: 'absolute',
            top: -120,
            right: -80,
            width: 500,
            height: 500,
            background: 'rgba(99,102,241,0.15)',
            borderRadius: '50%',
            filter: 'blur(60px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -100,
            left: 200,
            width: 400,
            height: 400,
            background: 'rgba(165,180,252,0.1)',
            borderRadius: '50%',
            filter: 'blur(80px)',
          }}
        />

        {/* 상단: 로고 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              background: 'rgba(255,255,255,0.15)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: 'white', fontSize: 30, fontWeight: 800, lineHeight: 1 }}>L</span>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px' }}>
            Lumen Books
          </span>
        </div>

        {/* 중앙: 메인 메시지 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* fit-content 대신 inline-flex로 감싸서 너비 자동 조정 */}
          <div style={{ display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(165,180,252,0.15)',
                border: '1px solid rgba(165,180,252,0.3)',
                borderRadius: 9999,
                padding: '8px 20px',
              }}
            >
              <span style={{ color: '#a5b4fc', fontSize: 16, fontWeight: 600, letterSpacing: '0.05em' }}>
                AI BOOK SUMMARY
              </span>
            </div>
          </div>

          {/* br 대신 flex column으로 줄바꿈 — @vercel/og는 br 미지원 */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              color: 'white',
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-2px',
            }}
          >
            <span>책 한 권의 핵심을</span>
            <span>슬라이드로 요약</span>
          </div>

          <div
            style={{
              color: 'rgba(165,180,252,0.85)',
              fontSize: 26,
              fontWeight: 400,
              lineHeight: 1.5,
              maxWidth: 700,
            }}
          >
            책 제목만 입력하면 AI가 7장의 아름다운 슬라이드로 정리해드립니다
          </div>
        </div>

        {/* 하단: URL + 슬라이드 미니 프리뷰 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', gap: 24 }}>
            {['무료 이용', '회원가입 불필요', '한국어·영어'].map((tag) => (
              <div
                key={tag}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'rgba(199,210,254,0.8)',
                  fontSize: 18,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    background: '#818cf8',
                    borderRadius: '50%',
                  }}
                />
                {tag}
              </div>
            ))}
          </div>
          <span style={{ color: 'rgba(165,180,252,0.5)', fontSize: 18 }}>lumenbooks.ai</span>
        </div>

        {/* 우측 장식: 슬라이드 카드 프리뷰 */}
        <div
          style={{
            position: 'absolute',
            right: 72,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {[
            { bg: '#1e1b4b', label: 'COVER', w: 180 },
            { bg: '#0f172a', label: 'SUMMARY', w: 160 },
            { bg: '#1c1500', label: 'CORE', w: 140 },
          ].map((card) => (
            <div
              key={card.label}
              style={{
                width: card.w,
                height: 100,
                background: card.bg,
                borderRadius: 12,
                border: '1px solid rgba(99,102,241,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              }}
            >
              <span style={{ color: 'rgba(165,180,252,0.4)', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em' }}>
                {card.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
