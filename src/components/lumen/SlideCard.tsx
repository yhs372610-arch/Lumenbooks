'use client';

import Image from 'next/image';
import type {
  Slide,
  CoverSlide,
  SummarySlide,
  CoreSlide,
  EmotionSlide,
  ActionSlide,
} from '@/types/slides';

const gradients: Record<string, string> = {
  cover: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)',
  summary: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  core: 'linear-gradient(135deg, #1c1500 0%, #3d3000 100%)',
  emotion: 'linear-gradient(135deg, #041c1c 0%, #0f4d4d 100%)',
  action: 'linear-gradient(135deg, #052e16 0%, #166534 100%)',
};

// 한국어 텍스트 줄바꿈 공통 스타일 — 어절 단위로 줄바꿈, 중간 잘림 방지
const KO_TEXT: React.CSSProperties = {
  wordBreak: 'keep-all',
  overflowWrap: 'break-word',
};

function CoverContent({ slide, coverImageUrl }: { slide: CoverSlide; coverImageUrl?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', textAlign: 'center', padding: 'clamp(24px, 5vw, 48px)' }}>
      {/* 책 표지 이미지 (있는 경우) */}
      {coverImageUrl && (
        <div style={{ marginBottom: '20px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
          <Image
            src={coverImageUrl}
            alt={`${slide.title} 표지`}
            width={96}
            height={140}
            style={{ display: 'block', objectFit: 'cover' }}
            unoptimized
          />
        </div>
      )}
      <div style={{ marginBottom: '12px', fontSize: '13px', fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(165,180,252,0.8)' }}>
        책 요약
      </div>
      <h1 style={{ ...KO_TEXT, fontSize: 'clamp(24px, 4vw, 44px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: '16px', maxWidth: '700px' }}>
        {slide.title}
      </h1>
      <div style={{ width: '48px', height: '3px', background: 'rgba(165,180,252,0.6)', borderRadius: '2px', marginBottom: '16px' }} />
      <div style={{ fontSize: '17px', color: 'rgba(199,210,254,0.9)', marginBottom: '18px', fontStyle: 'italic' }}>
        by {slide.author}
      </div>
      <p style={{ ...KO_TEXT, fontSize: '16px', color: 'rgba(165,180,252,0.85)', maxWidth: '520px', lineHeight: 1.8 }}>
        {slide.tagline}
      </p>
      <p style={{ ...KO_TEXT, fontSize: '14px', color: 'rgba(165,180,252,0.55)', maxWidth: '560px', lineHeight: 1.8, marginTop: '14px' }}>
        {slide.content}
      </p>
    </div>
  );
}

function SummaryContent({ slide }: { slide: SummarySlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)' }}>
      {slide.chapterLabel && (
        <div style={{ marginBottom: '16px' }}>
          <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '9999px', border: '1px solid rgba(148,163,184,0.3)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(148,163,184,0.9)', textTransform: 'uppercase' }}>
            {slide.chapterLabel}
          </span>
        </div>
      )}
      <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px', lineHeight: 1.4 }}>
        {slide.title}
      </h2>
      <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: 'rgba(148,163,184,0.9)', lineHeight: 1.75, maxWidth: '680px', marginBottom: slide.quote ? '20px' : '0' }}>
        {slide.content}
      </p>
      {slide.quote && (
        <blockquote style={{ ...KO_TEXT, borderLeft: '3px solid rgba(148,163,184,0.4)', paddingLeft: '16px', margin: '0', color: 'rgba(148,163,184,0.7)', fontStyle: 'italic', fontSize: 'clamp(13px, 3vw, 16px)', lineHeight: 1.7 }}>
          &ldquo;{slide.quote}&rdquo;
        </blockquote>
      )}
    </div>
  );
}

function CoreContent({ slide }: { slide: CoreSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)' }}>
      {/* 장식용 따옴표 — 크기를 줄이고 절대 위치로 처리하여 공간 낭비 제거 */}
      <div style={{ fontSize: '52px', lineHeight: 1, color: 'rgba(251,191,36,0.25)', fontFamily: 'Georgia, serif', marginBottom: '4px', userSelect: 'none' }}>
        &ldquo;
      </div>
      {slide.quote && (
        <p style={{ ...KO_TEXT, fontSize: 'clamp(18px, 2.8vw, 26px)', fontWeight: 600, color: '#fbbf24', lineHeight: 1.6, marginBottom: '24px', maxWidth: '700px', fontStyle: 'italic' }}>
          {slide.quote}
        </p>
      )}
      <h2 style={{ ...KO_TEXT, fontSize: 'clamp(20px, 2.8vw, 30px)', fontWeight: 700, color: '#fef3c7', marginBottom: '14px', lineHeight: 1.4 }}>
        {slide.title}
      </h2>
      <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: 'rgba(253,230,138,0.8)', lineHeight: 1.75, maxWidth: '660px' }}>
        {slide.content}
      </p>
    </div>
  );
}

function EmotionContent({ slide }: { slide: EmotionSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)' }}>
      <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#ccfbf1', marginBottom: '14px', lineHeight: 1.4 }}>
        {slide.title}
      </h2>
      <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: 'rgba(153,246,228,0.85)', lineHeight: 1.75, maxWidth: '660px', marginBottom: '18px' }}>
        {slide.content}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
        {slide.keywords.map((keyword, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              padding: '6px 16px',
              borderRadius: '9999px',
              background: 'rgba(20,184,166,0.2)',
              border: '1px solid rgba(20,184,166,0.4)',
              fontSize: '13px',
              fontWeight: 500,
              color: '#5eead4',
            }}
          >
            {keyword}
          </span>
        ))}
      </div>
      <div style={{ background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.3)', borderRadius: '12px', padding: '20px 24px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', color: 'rgba(94,234,212,0.6)', marginBottom: '10px' }}>
          생각해보기
        </div>
        <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: '#99f6e4', lineHeight: 1.7, fontStyle: 'italic' }}>
          {slide.reflectiveQuestion}
        </p>
      </div>
    </div>
  );
}

function ActionContent({ slide }: { slide: ActionSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)' }}>
      <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#d1fae5', marginBottom: '10px', lineHeight: 1.4 }}>
        {slide.title}
      </h2>
      <p style={{ ...KO_TEXT, fontSize: 'clamp(13px, 3.5vw, 16px)', color: 'rgba(167,243,208,0.75)', lineHeight: 1.7, maxWidth: '600px', marginBottom: '18px' }}>
        {slide.content}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {slide.actions.map((action, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '16px',
              background: 'rgba(22,101,52,0.4)',
              border: '1px solid rgba(34,197,94,0.25)',
              borderRadius: '10px',
              padding: '14px 18px',
            }}
          >
            <span style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(34,197,94,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, color: '#4ade80' }}>
              {i + 1}
            </span>
            <span style={{ ...KO_TEXT, fontSize: 'clamp(13px, 3.5vw, 16px)', color: '#bbf7d0', lineHeight: 1.6, paddingTop: '4px' }}>
              {action}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface SlideCardProps {
  slide: Slide;
  coverImageUrl?: string; // 커버 슬라이드 전용 책 표지 이미지
}

export default function SlideCard({ slide, coverImageUrl }: SlideCardProps) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: gradients[slide.type],
        borderRadius: '16px',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* 미묘한 광택 오버레이 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at top right, rgba(255,255,255,0.04), transparent 60%)',
          pointerEvents: 'none',
        }}
      />
      {/* 내용이 많을 때 세로 스크롤 허용 — 가로 스와이프는 SlideViewer에서 처리 */}
      <div style={{ position: 'relative', width: '100%', height: '100%', overflowY: 'auto' }}>
        {slide.type === 'cover' && <CoverContent slide={slide} coverImageUrl={coverImageUrl} />}
        {slide.type === 'summary' && <SummaryContent slide={slide} />}
        {slide.type === 'core' && <CoreContent slide={slide} />}
        {slide.type === 'emotion' && <EmotionContent slide={slide} />}
        {slide.type === 'action' && <ActionContent slide={slide} />}
      </div>
    </div>
  );
}
