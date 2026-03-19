import { ImageResponse } from 'next/og';

// 1200×630 OG 이미지 — SNS 공유 시 미리보기 카드
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Lumen Books — 책 속의 지혜를, 더 나은 삶으로';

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
        {/* 배경 글로우 */}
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
          {/* 모토 뱃지 */}
          <div style={{ display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'rgba(165,180,252,0.15)',
                border: '1px solid rgba(165,180,252,0.3)',
                borderRadius: 9999,
                padding: '8px 20px',
              }}
            >
              <span style={{ color: '#a5b4fc', fontSize: 16, fontWeight: 600, letterSpacing: '0.05em' }}>
                책 속의 지혜를, 더 나은 삶으로
              </span>
            </div>
          </div>

          {/* 메인 헤드라인 */}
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
            <span>좋은 책 한 권이</span>
            <span>삶의 방향을 바꾼다</span>
          </div>

          {/* 서브 문구 — 한 줄 */}
          <div
            style={{
              color: 'rgba(165,180,252,0.85)',
              fontSize: 22,
              fontWeight: 400,
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            AI가 책의 정수를 인사이트 · 철학 · 실천 슬라이드로 담아드립니다
          </div>
        </div>

        {/* 하단: 특징 태그 + 도메인 */}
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
                <div style={{ width: 8, height: 8, background: '#818cf8', borderRadius: '50%' }} />
                {tag}
              </div>
            ))}
          </div>
          <span style={{ color: 'rgba(165,180,252,0.5)', fontSize: 18 }}>lumenbooks.pages.dev</span>
        </div>

        {/* 우측: 펼쳐진 책 일러스트 */}
        <div
          style={{
            position: 'absolute',
            right: 80,
            top: 175,
            display: 'flex',
            boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          }}
        >
          {/* 왼쪽 페이지 */}
          <div
            style={{
              width: 136,
              height: 280,
              background: 'rgba(226,232,255,0.11)',
              borderRadius: '6px 0 0 6px',
              border: '1px solid rgba(165,180,252,0.22)',
              borderRight: 'none',
              display: 'flex',
              flexDirection: 'column',
              padding: '22px 16px 18px 16px',
              gap: 0,
            }}
          >
            {/* 챕터 제목 */}
            <div style={{ width: 72, height: 4, background: 'rgba(165,180,252,0.7)', borderRadius: 2, marginBottom: 6 }} />
            <div style={{ width: 52, height: 3, background: 'rgba(165,180,252,0.35)', borderRadius: 2, marginBottom: 16 }} />
            {/* 본문 줄 */}
            {[88, 100, 74, 100, 82, 100, 68, 94].map((w, i) => (
              <div key={i} style={{ width: w, height: 2, background: 'rgba(165,180,252,0.18)', borderRadius: 1, marginBottom: 8 }} />
            ))}
            {/* 하이라이트 문장 */}
            <div style={{ display: 'flex', marginTop: 10 }}>
              <div style={{ width: 3, background: 'rgba(165,180,252,0.6)', borderRadius: 2, marginRight: 8 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ width: 96, height: 2, background: 'rgba(165,180,252,0.45)', borderRadius: 1 }} />
                <div style={{ width: 76, height: 2, background: 'rgba(165,180,252,0.45)', borderRadius: 1 }} />
              </div>
            </div>
            {/* 페이지 번호 */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <div style={{ width: 18, height: 2, background: 'rgba(165,180,252,0.3)', borderRadius: 1 }} />
            </div>
          </div>

          {/* 책등 (spine) */}
          <div
            style={{
              width: 12,
              height: 280,
              background: 'linear-gradient(to right, rgba(79,70,229,0.7), rgba(99,102,241,0.4))',
              display: 'flex',
            }}
          />

          {/* 오른쪽 페이지 */}
          <div
            style={{
              width: 136,
              height: 280,
              background: 'rgba(226,232,255,0.07)',
              borderRadius: '0 6px 6px 0',
              border: '1px solid rgba(165,180,252,0.15)',
              borderLeft: 'none',
              display: 'flex',
              flexDirection: 'column',
              padding: '22px 16px 18px 16px',
              gap: 0,
            }}
          >
            {/* 본문 줄 */}
            {[82, 100, 66, 100, 78, 100, 90, 62].map((w, i) => (
              <div key={i} style={{ width: w, height: 2, background: 'rgba(165,180,252,0.14)', borderRadius: 1, marginBottom: 8 }} />
            ))}
            {/* 빛나는 인사이트 박스 */}
            <div
              style={{
                marginTop: 12,
                background: 'rgba(165,180,252,0.12)',
                border: '1px solid rgba(165,180,252,0.25)',
                borderRadius: 6,
                padding: '10px 10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ width: 100, height: 2, background: 'rgba(165,180,252,0.5)', borderRadius: 1 }} />
              <div style={{ width: 80, height: 2, background: 'rgba(165,180,252,0.5)', borderRadius: 1 }} />
              <div style={{ width: 60, height: 2, background: 'rgba(165,180,252,0.5)', borderRadius: 1 }} />
            </div>
            {/* 페이지 번호 */}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
              <div style={{ width: 18, height: 2, background: 'rgba(165,180,252,0.22)', borderRadius: 1 }} />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
