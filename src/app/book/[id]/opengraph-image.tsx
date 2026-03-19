// Edge Runtime — Cloudflare Pages 환경에서 동적 OG 이미지 생성
export const runtime = 'edge';

import { ImageResponse } from 'next/og';
import { Redis } from '@upstash/redis';
import type { BookSummary } from '@/types/slides';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Redis에서 공유 데이터 불러오기
async function getBookSummary(id: string): Promise<BookSummary | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  if (!/^[A-Za-z0-9]{8}$/.test(id)) return null;

  try {
    const redis = new Redis({ url, token });
    const raw = await redis.get(`lumen:share:${id}`);
    if (!raw) return null;
    return (typeof raw === 'string' ? JSON.parse(raw) : raw) as BookSummary;
  } catch {
    return null;
  }
}

export default async function OGImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const summary = await getBookSummary(id);

  const bookTitle = summary?.bookTitle ?? null;
  const author = summary?.author ?? null;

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
          <span style={{ color: 'rgba(255,255,255,0.9)', fontSize: 28, fontWeight: 700 }}>
            Lumen Books
          </span>
        </div>

        {/* 중앙: 책 제목 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* AI 요약 뱃지 */}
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
                AI 핵심 요약 슬라이드
              </span>
            </div>
          </div>

          {/* 책 제목 또는 기본 메시지 */}
          {bookTitle ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  color: 'white',
                  fontSize: bookTitle.length > 20 ? 52 : 68,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-1.5px',
                  wordBreak: 'keep-all',
                }}
              >
                《{bookTitle}》
              </div>
              {author && (
                <div style={{ color: 'rgba(165,180,252,0.8)', fontSize: 24, fontWeight: 400 }}>
                  {author} 저
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                color: 'white',
                fontSize: 68,
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-2px',
              }}
            >
              책 핵심 요약
            </div>
          )}

          {/* 서브 문구 */}
          <div
            style={{
              color: 'rgba(165,180,252,0.75)',
              fontSize: 20,
              fontWeight: 400,
              lineHeight: 1,
            }}
          >
            책 속의 지혜를, 더 나은 삶으로
          </div>
        </div>

        {/* 하단: 도메인 */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <span style={{ color: 'rgba(165,180,252,0.5)', fontSize: 18 }}>lumenbooks.pages.dev</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
