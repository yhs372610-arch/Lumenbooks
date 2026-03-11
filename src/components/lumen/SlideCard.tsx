'use client';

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

function CoverContent({ slide }: { slide: CoverSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', textAlign: 'center', padding: '48px' }}>
      <div style={{ marginBottom: '16px', fontSize: '13px', fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(165,180,252,0.8)' }}>
        책 요약
      </div>
      <h1 style={{ fontSize: 'clamp(28px, 5vw, 52px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.15, marginBottom: '20px', maxWidth: '700px' }}>
        {slide.title}
      </h1>
      <div style={{ width: '48px', height: '3px', background: 'rgba(165,180,252,0.6)', borderRadius: '2px', marginBottom: '20px' }} />
      <div style={{ fontSize: '18px', color: 'rgba(199,210,254,0.9)', marginBottom: '24px', fontStyle: 'italic' }}>
        by {slide.author}
      </div>
      <p style={{ fontSize: '16px', color: 'rgba(165,180,252,0.75)', maxWidth: '520px', lineHeight: 1.7 }}>
        {slide.tagline}
      </p>
      <p style={{ fontSize: '14px', color: 'rgba(165,180,252,0.5)', maxWidth: '560px', lineHeight: 1.7, marginTop: '16px' }}>
        {slide.content}
      </p>
    </div>
  );
}

function SummaryContent({ slide }: { slide: SummarySlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: '48px' }}>
      {slide.chapterLabel && (
        <div style={{ marginBottom: '16px' }}>
          <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '9999px', border: '1px solid rgba(148,163,184,0.3)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', color: 'rgba(148,163,184,0.9)', textTransform: 'uppercase' }}>
            {slide.chapterLabel}
          </span>
        </div>
      )}
      <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: '#f1f5f9', marginBottom: '20px', lineHeight: 1.3 }}>
        {slide.title}
      </h2>
      <p style={{ fontSize: '16px', color: 'rgba(148,163,184,0.9)', lineHeight: 1.8, maxWidth: '680px', marginBottom: slide.quote ? '28px' : '0' }}>
        {slide.content}
      </p>
      {slide.quote && (
        <blockquote style={{ borderLeft: '3px solid rgba(148,163,184,0.4)', paddingLeft: '20px', margin: '0', color: 'rgba(148,163,184,0.7)', fontStyle: 'italic', fontSize: '15px', lineHeight: 1.7 }}>
          &ldquo;{slide.quote}&rdquo;
        </blockquote>
      )}
    </div>
  );
}

function CoreContent({ slide }: { slide: CoreSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: '48px' }}>
      <div style={{ fontSize: '80px', lineHeight: 1, color: 'rgba(251,191,36,0.3)', fontFamily: 'Georgia, serif', marginBottom: '8px' }}>
        &ldquo;
      </div>
      {slide.quote && (
        <p style={{ fontSize: 'clamp(18px, 3vw, 28px)', fontWeight: 600, color: '#fbbf24', lineHeight: 1.5, marginBottom: '28px', maxWidth: '700px', fontStyle: 'italic' }}>
          {slide.quote}
        </p>
      )}
      <h2 style={{ fontSize: 'clamp(20px, 3vw, 32px)', fontWeight: 700, color: '#fef3c7', marginBottom: '16px', lineHeight: 1.3 }}>
        {slide.title}
      </h2>
      <p style={{ fontSize: '16px', color: 'rgba(253,230,138,0.75)', lineHeight: 1.8, maxWidth: '660px' }}>
        {slide.content}
      </p>
    </div>
  );
}

function EmotionContent({ slide }: { slide: EmotionSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: '48px' }}>
      <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: '#ccfbf1', marginBottom: '20px', lineHeight: 1.3 }}>
        {slide.title}
      </h2>
      <p style={{ fontSize: '16px', color: 'rgba(153,246,228,0.8)', lineHeight: 1.8, maxWidth: '660px', marginBottom: '28px' }}>
        {slide.content}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '32px' }}>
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
        <p style={{ fontSize: '16px', color: '#99f6e4', lineHeight: 1.7, fontStyle: 'italic' }}>
          {slide.reflectiveQuestion}
        </p>
      </div>
    </div>
  );
}

function ActionContent({ slide }: { slide: ActionSlide }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', padding: '48px' }}>
      <h2 style={{ fontSize: 'clamp(22px, 3.5vw, 36px)', fontWeight: 700, color: '#d1fae5', marginBottom: '12px', lineHeight: 1.3 }}>
        {slide.title}
      </h2>
      <p style={{ fontSize: '15px', color: 'rgba(167,243,208,0.7)', lineHeight: 1.7, maxWidth: '600px', marginBottom: '28px' }}>
        {slide.content}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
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
            <span style={{ fontSize: '15px', color: '#bbf7d0', lineHeight: 1.6, paddingTop: '4px' }}>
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
}

export default function SlideCard({ slide }: SlideCardProps) {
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
      {/* Subtle noise texture overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at top right, rgba(255,255,255,0.04), transparent 60%)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {slide.type === 'cover' && <CoverContent slide={slide} />}
        {slide.type === 'summary' && <SummaryContent slide={slide} />}
        {slide.type === 'core' && <CoreContent slide={slide} />}
        {slide.type === 'emotion' && <EmotionContent slide={slide} />}
        {slide.type === 'action' && <ActionContent slide={slide} />}
      </div>
    </div>
  );
}
