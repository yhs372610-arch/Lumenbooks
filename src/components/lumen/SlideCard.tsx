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
import { THEMES, type ThemeName, type SlideTypeColors } from '@/lib/themes';

// 한국어 텍스트 줄바꿈 공통 스타일 — 어절 단위로 줄바꿈, 중간 잘림 방지
const KO_TEXT: React.CSSProperties = {
  wordBreak: 'keep-all',
  overflowWrap: 'break-word',
};

function CoverContent({
  slide,
  coverImageUrl,
  colors,
}: {
  slide: CoverSlide;
  coverImageUrl?: string;
  colors: SlideTypeColors;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', textAlign: 'center', padding: 'clamp(24px, 5vw, 48px)' }}>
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
      <div style={{ marginBottom: '12px', fontSize: '13px', fontWeight: 600, letterSpacing: '0.1em', color: colors.accentMuted }}>
        책 요약
      </div>
      <h1 style={{ ...KO_TEXT, fontSize: 'clamp(24px, 4vw, 44px)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, marginBottom: '16px', maxWidth: '700px' }}>
        {slide.title}
      </h1>
      <div style={{ width: '48px', height: '3px', background: colors.accentMuted, borderRadius: '2px', marginBottom: '16px' }} />
      <div style={{ fontSize: '17px', color: colors.accentMuted, marginBottom: '18px', fontStyle: 'italic' }}>
        by {slide.author}
      </div>
      <p style={{ ...KO_TEXT, fontSize: '16px', color: colors.accentMuted, maxWidth: '520px', lineHeight: 1.8 }}>
        {slide.tagline}
      </p>
      <p style={{ ...KO_TEXT, fontSize: '14px', color: 'rgba(255,255,255,0.65)', maxWidth: '560px', lineHeight: 1.8, marginTop: '14px' }}>
        {slide.content}
      </p>
    </div>
  );
}

function SummaryContent({ slide, colors, coverImageUrl }: { slide: SummarySlide; colors: SlideTypeColors; coverImageUrl?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)', gap: 'clamp(24px, 4vw, 48px)' }}>
      {/* 왼쪽: 텍스트 내용 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        {slide.chapterLabel && (
          <div style={{ marginBottom: '16px' }}>
            <span style={{ display: 'inline-block', padding: '4px 12px', borderRadius: '9999px', border: `1px solid ${colors.chipBorder}`, fontSize: '12px', fontWeight: 600, letterSpacing: '0.1em', color: colors.chipText, textTransform: 'uppercase' }}>
              {slide.chapterLabel}
            </span>
          </div>
        )}
        <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#f1f5f9', marginBottom: '16px', lineHeight: 1.4 }}>
          {slide.title}
        </h2>
        <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: colors.accentMuted, lineHeight: 1.75, marginBottom: slide.quote ? '20px' : '0' }}>
          {slide.content}
        </p>
        {slide.quote && (
          <blockquote style={{ ...KO_TEXT, borderLeft: `3px solid ${colors.accentDim}`, paddingLeft: '16px', margin: '0', color: colors.accentMuted, fontStyle: 'italic', fontSize: 'clamp(13px, 3vw, 16px)', lineHeight: 1.7, opacity: 0.8 }}>
            &ldquo;{slide.quote}&rdquo;
          </blockquote>
        )}
      </div>

      {/* 오른쪽: 책 표지 이미지 (데스크탑에서만 표시) */}
      {coverImageUrl && (
        <div className="hidden sm:flex" style={{ flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            position: 'relative',
            transform: 'rotate(3deg)',
            transition: 'transform 0.3s ease',
          }}>
            {/* 책 뒤 글로우 효과 */}
            <div style={{
              position: 'absolute',
              inset: '-12px',
              background: colors.accentDim,
              filter: 'blur(24px)',
              borderRadius: '8px',
            }} />
            <div style={{
              position: 'relative',
              borderRadius: '6px',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            }}>
              <Image
                src={coverImageUrl}
                alt="book cover"
                width={140}
                height={200}
                style={{ display: 'block', objectFit: 'cover', width: 'clamp(90px, 9vw, 140px)', height: 'auto' }}
                unoptimized
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CoreContent({ slide, colors, coverImageUrl }: { slide: CoreSlide; colors: SlideTypeColors; coverImageUrl?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)', gap: 'clamp(24px, 4vw, 48px)' }}>
      {/* 왼쪽: 텍스트 내용 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        <div style={{ fontSize: '52px', lineHeight: 1, color: colors.accentDim, fontFamily: 'Georgia, serif', marginBottom: '4px', userSelect: 'none' }}>
          &ldquo;
        </div>
        {slide.quote && (
          <p style={{ ...KO_TEXT, fontSize: 'clamp(18px, 2.8vw, 26px)', fontWeight: 600, color: colors.accent, lineHeight: 1.6, marginBottom: '24px', fontStyle: 'italic' }}>
            {slide.quote}
          </p>
        )}
        <h2 style={{ ...KO_TEXT, fontSize: 'clamp(20px, 2.8vw, 30px)', fontWeight: 700, color: '#ffffff', marginBottom: '14px', lineHeight: 1.4 }}>
          {slide.title}
        </h2>
        <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: colors.accentMuted, lineHeight: 1.75 }}>
          {slide.content}
        </p>
      </div>

      {/* 오른쪽: 책 표지 이미지 (데스크탑에서만 표시) */}
      {coverImageUrl && (
        <div className="hidden sm:flex" style={{ flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', transform: 'rotate(-3deg)' }}>
            <div style={{ position: 'absolute', inset: '-12px', background: colors.accentDim, filter: 'blur(24px)', borderRadius: '8px' }} />
            <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
              <Image src={coverImageUrl} alt="book cover" width={140} height={200} style={{ display: 'block', objectFit: 'cover', width: 'clamp(90px, 9vw, 140px)', height: 'auto' }} unoptimized />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmotionContent({ slide, colors, coverImageUrl }: { slide: EmotionSlide; colors: SlideTypeColors; coverImageUrl?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)', gap: 'clamp(24px, 4vw, 48px)' }}>
      {/* 왼쪽: 텍스트 내용 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#ffffff', marginBottom: '14px', lineHeight: 1.4 }}>
          {slide.title}
        </h2>
        <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: colors.accentMuted, lineHeight: 1.75, marginBottom: '18px' }}>
          {slide.content}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '18px' }}>
          {slide.keywords.map((keyword, i) => (
            <span key={i} style={{ display: 'inline-block', padding: '6px 16px', borderRadius: '9999px', background: colors.chipBg, border: `1px solid ${colors.chipBorder}`, fontSize: '13px', fontWeight: 500, color: colors.chipText }}>
              {keyword}
            </span>
          ))}
        </div>
        <div style={{ background: colors.boxBg, border: `1px solid ${colors.boxBorder}`, borderRadius: '12px', padding: '20px 24px' }}>
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.1em', color: colors.accentDim, marginBottom: '10px' }}>
            생각해보기
          </div>
          <p style={{ ...KO_TEXT, fontSize: 'clamp(14px, 3.5vw, 17px)', color: colors.accent, lineHeight: 1.7, fontStyle: 'italic' }}>
            {slide.reflectiveQuestion}
          </p>
        </div>
      </div>

      {/* 오른쪽: 책 표지 이미지 (데스크탑에서만 표시) */}
      {coverImageUrl && (
        <div className="hidden sm:flex" style={{ flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', transform: 'rotate(2deg)' }}>
            <div style={{ position: 'absolute', inset: '-12px', background: colors.accentDim, filter: 'blur(24px)', borderRadius: '8px' }} />
            <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
              <Image src={coverImageUrl} alt="book cover" width={140} height={200} style={{ display: 'block', objectFit: 'cover', width: 'clamp(90px, 9vw, 140px)', height: 'auto' }} unoptimized />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionContent({ slide, colors, coverImageUrl }: { slide: ActionSlide; colors: SlideTypeColors; coverImageUrl?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', minHeight: '100%', padding: 'clamp(24px, 5vw, 48px)', gap: 'clamp(24px, 4vw, 48px)' }}>
      {/* 왼쪽: 텍스트 내용 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
        <h2 style={{ ...KO_TEXT, fontSize: 'clamp(18px, 3.5vw, 36px)', fontWeight: 700, color: '#ffffff', marginBottom: '10px', lineHeight: 1.4 }}>
          {slide.title}
        </h2>
        <p style={{ ...KO_TEXT, fontSize: 'clamp(13px, 3.5vw, 16px)', color: colors.accentMuted, lineHeight: 1.7, marginBottom: '18px', opacity: 0.85 }}>
          {slide.content}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {slide.actions.map((action, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', background: colors.boxBg, border: `1px solid ${colors.boxBorder}`, borderRadius: '10px', padding: '14px 18px' }}>
              <span style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', background: colors.chipBg, border: `1px solid ${colors.chipBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, color: colors.chipText }}>
                {i + 1}
              </span>
              <span style={{ ...KO_TEXT, fontSize: 'clamp(13px, 3.5vw, 16px)', color: colors.accentMuted, lineHeight: 1.6, paddingTop: '4px' }}>
                {action}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 오른쪽: 책 표지 이미지 (데스크탑에서만 표시) */}
      {coverImageUrl && (
        <div className="hidden sm:flex" style={{ flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'relative', transform: 'rotate(-2deg)' }}>
            <div style={{ position: 'absolute', inset: '-12px', background: colors.accentDim, filter: 'blur(24px)', borderRadius: '8px' }} />
            <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
              <Image src={coverImageUrl} alt="book cover" width={140} height={200} style={{ display: 'block', objectFit: 'cover', width: 'clamp(90px, 9vw, 140px)', height: 'auto' }} unoptimized />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SlideCardProps {
  slide: Slide;
  coverImageUrl?: string;
  theme?: ThemeName;
}

export default function SlideCard({ slide, coverImageUrl, theme = 'cosmic' }: SlideCardProps) {
  const colors = THEMES[theme][slide.type];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: colors.gradient,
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
        {slide.type === 'cover' && <CoverContent slide={slide} coverImageUrl={coverImageUrl} colors={colors} />}
        {slide.type === 'summary' && <SummaryContent slide={slide} coverImageUrl={coverImageUrl} colors={colors} />}
        {slide.type === 'core' && <CoreContent slide={slide} coverImageUrl={coverImageUrl} colors={colors} />}
        {slide.type === 'emotion' && <EmotionContent slide={slide} coverImageUrl={coverImageUrl} colors={colors} />}
        {slide.type === 'action' && <ActionContent slide={slide} coverImageUrl={coverImageUrl} colors={colors} />}
      </div>
    </div>
  );
}
