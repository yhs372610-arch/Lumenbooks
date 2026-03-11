'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download } from 'lucide-react';
import type { BookSummary } from '@/types/slides';
import SlideCard from './SlideCard';

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? '100%' : '-100%',
    opacity: 0,
  }),
};

interface SlideViewerProps {
  summary: BookSummary;
  onClose: () => void;
}

export default function SlideViewer({ summary, onClose }: SlideViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  const goNext = useCallback(() => {
    if (currentIndex < summary.slides.length - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, summary.slides.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, onClose]);

  const touchStartX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) {
      if (delta > 0) goNext();
      else goPrev();
    }
  };

  // 현재 슬라이드를 PNG로 저장
  const handleSave = async () => {
    if (!slideRef.current || isSaving) return;
    setIsSaving(true);
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(slideRef.current, {
        pixelRatio: 2, // 고해상도 저장
        cacheBust: true,
      });
      const link = document.createElement('a');
      link.download = `${summary.bookTitle}-${currentIndex + 1}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('슬라이드 저장 실패:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const currentSlide = summary.slides[currentIndex];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#09090b',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 50,
      }}
    >
      {/* 상단 바 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={onClose}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'rgba(255,255,255,0.6)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            padding: '6px 12px',
            borderRadius: '8px',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
        >
          ← 새 책 검색
        </button>

        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
          {currentIndex + 1} / {summary.slides.length}
        </div>

        {/* 오른쪽: 책 제목 + 저장 버튼 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: 500, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {summary.bookTitle}
          </div>
          {/* 슬라이드 PNG 저장 버튼 */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            title="이미지로 저장"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.06)',
              color: isSaving ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.7)',
              cursor: isSaving ? 'wait' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => !isSaving && (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >
            <Download style={{ width: '16px', height: '16px' }} />
          </button>
        </div>
      </div>

      {/* 슬라이드 영역 */}
      <div
        style={{ flex: 1, position: 'relative', overflow: 'hidden', padding: '0 16px 12px' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            style={{ position: 'absolute', inset: 0, padding: '0 16px 12px' }}
            ref={slideRef}
          >
            <SlideCard slide={currentSlide} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 하단 네비게이션 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          padding: '12px 20px 20px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.15)',
            background: currentIndex === 0 ? 'transparent' : 'rgba(255,255,255,0.08)',
            color: currentIndex === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)',
            cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          ←
        </button>

        {/* 도트 인디케이터 */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {summary.slides.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > currentIndex ? 1 : -1);
                setCurrentIndex(i);
              }}
              style={{
                width: i === currentIndex ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: i === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.25)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={currentIndex === summary.slides.length - 1}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.15)',
            background: currentIndex === summary.slides.length - 1 ? 'transparent' : 'rgba(255,255,255,0.08)',
            color: currentIndex === summary.slides.length - 1 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)',
            cursor: currentIndex === summary.slides.length - 1 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          →
        </button>
      </div>
    </div>
  );
}
