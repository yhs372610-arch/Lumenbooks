'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share2, FileDown, Check, ShoppingCart, Images, Bookmark, BookmarkCheck } from 'lucide-react';
import type { BookSummary } from '@/types/slides';
import SlideCard from './SlideCard';
import { encodeSummary } from '@/lib/share';
import { useBookmarks } from '@/hooks/useBookmarks';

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
  /** 공유 링크로 진입한 뷰어 여부 — 상단 배너·마지막 CTA 슬라이드 표시 */
  isSharedView?: boolean;
}

// Kakao SDK 전역 타입 선언
declare global {
  interface Window {
    Kakao?: {
      isInitialized: () => boolean;
      init: (key: string) => void;
      Share: {
        sendDefault: (params: object) => void;
      };
    };
  }
}

export default function SlideViewer({ summary, onClose, isSharedView = false }: SlideViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [shareToast, setShareToast] = useState(false);  // 링크복사 완료 토스트
  const [isSharing, setIsSharing] = useState(false);    // 공유 링크 생성 중 여부
  const [shareUrl, setShareUrl] = useState<string | null>(null); // 생성된 공유 URL
  const [showShareMenu, setShowShareMenu] = useState(false);     // 소셜 공유 드롭다운
  const [showBuyMenu, setShowBuyMenu] = useState(false); // 책 구매 드롭다운 표시 여부
  const [isLoadingAladinLink, setIsLoadingAladinLink] = useState(false); // 알라딘 TTB 링크 로딩 중
  const [isMobile, setIsMobile] = useState(false); // 모바일 여부 (화면 폭 640px 미만)
  const [isExportingZip, setIsExportingZip] = useState(false); // 전체 슬라이드 ZIP 저장 중
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks();
  const slideRef = useRef<HTMLDivElement>(null);
  // PDF 렌더링용 숨겨진 컨테이너
  const pdfContainerRef = useRef<HTMLDivElement>(null);

  // 공유 뷰어일 때 마지막에 CTA 슬라이드 1장 추가
  const totalSlides = summary.slides.length + (isSharedView ? 1 : 0);

  // PNG dataUrl에 lumenbooks.kr 워터마크를 우측 하단에 삽입
  const addWatermark = (dataUrl: string): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        const fontSize = Math.max(18, img.width * 0.02);
        ctx.font = `500 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText('lumenbooks.kr', img.width - fontSize, img.height - fontSize * 0.8);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = dataUrl;
    });

  const goNext = useCallback(() => {
    if (currentIndex < totalSlides - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, totalSlides]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);  // ← goPrev 정의 유지

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev, onClose]);

  // 화면 크기 감지 — 모바일 레이아웃 전환
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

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

  // 현재 슬라이드를 PNG로 저장 (워터마크 포함)
  const handleSave = async () => {
    if (!slideRef.current || isSaving) return;
    setIsSaving(true);
    try {
      const { toPng } = await import('html-to-image');
      const raw = await toPng(slideRef.current, { pixelRatio: 2, cacheBust: true });
      const dataUrl = await addWatermark(raw);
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

  // 전체 슬라이드를 PDF로 내보내기
  const handleExportPdf = async () => {
    if (!pdfContainerRef.current || isExportingPdf) return;
    setIsExportingPdf(true);
    try {
      const { toPng } = await import('html-to-image');
      const { jsPDF } = await import('jspdf');

      const slideEls = pdfContainerRef.current.children;
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1280, 720],
        hotfixes: ['px_scaling'],
      });

      for (let i = 0; i < slideEls.length; i++) {
        const el = slideEls[i] as HTMLElement;
        const dataUrl = await toPng(el, { pixelRatio: 1.5, cacheBust: true });
        if (i > 0) pdf.addPage([1280, 720], 'landscape');
        pdf.addImage(dataUrl, 'PNG', 0, 0, 1280, 720);
      }

      pdf.save(`${summary.bookTitle}.pdf`);
    } catch (err) {
      console.error('PDF 내보내기 실패:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // 전체 슬라이드를 개별 PNG로 묶어 ZIP 파일로 다운로드
  const handleExportZip = async () => {
    if (!pdfContainerRef.current || isExportingZip) return;
    setIsExportingZip(true);
    try {
      const { toPng } = await import('html-to-image');
      const JSZip = (await import('jszip')).default;

      const zip = new JSZip();
      const slideEls = pdfContainerRef.current.children;

      for (let i = 0; i < slideEls.length; i++) {
        const el = slideEls[i] as HTMLElement;
        const raw = await toPng(el, { pixelRatio: 2, cacheBust: true });
        // 워터마크 삽입 후 base64 추출
        const dataUrl = await addWatermark(raw);
        const base64 = dataUrl.split(',')[1];
        zip.file(`${summary.bookTitle}-${String(i + 1).padStart(2, '0')}.png`, base64, { base64: true });
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `${summary.bookTitle}-slides.zip`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('ZIP 저장 실패:', err);
    } finally {
      setIsExportingZip(false);
    }
  };

  // 공유 URL 생성 (최초 1회만 서버 호출, 이후 캐시된 URL 재사용)
  const getShareUrl = async (): Promise<string> => {
    if (shareUrl) return shareUrl;
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(summary),
      });
      const json = await res.json();
      const url = `${window.location.origin}/book/${json.id}`;
      setShareUrl(url);
      return url;
    } catch {
      // 서버 저장 실패 시 긴 URL 방식으로 폴백
      const encoded = encodeSummary(summary);
      const url = `${window.location.origin}/book?s=${encoded}`;
      setShareUrl(url);
      return url;
    }
  };

  // 공유 버튼 클릭 → URL 생성 후 소셜 공유 드롭다운 표시
  const handleShare = async () => {
    if (isSharing) return;
    if (shareUrl) {
      setShowShareMenu((v) => !v);
      return;
    }
    setIsSharing(true);
    try {
      await getShareUrl();
      setShowShareMenu(true);
    } finally {
      setIsSharing(false);
    }
  };

  // 링크 복사
  const handleCopyLink = async () => {
    const url = await getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('공유 링크를 복사하세요:', url);
    }
    setShareToast(true);
    setShowShareMenu(false);
    setTimeout(() => setShareToast(false), 2500);
  };

  // 트위터(X) 공유
  const handleShareTwitter = async () => {
    const url = await getShareUrl();
    const text = `《${summary.bookTitle}》 핵심 내용을 AI 슬라이드로 확인해보세요!\n\n`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      '_blank',
      'noopener,noreferrer,width=600,height=400'
    );
    setShowShareMenu(false);
  };

  // 카카오톡 공유 (NEXT_PUBLIC_KAKAO_JS_KEY 환경변수 필요)
  const handleShareKakao = async () => {
    const url = await getShareUrl();
    const kakaoKey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

    if (!kakaoKey) {
      // 카카오 앱키 미설정 시 링크 복사로 대체
      await handleCopyLink();
      return;
    }

    try {
      // Kakao SDK 동적 로드 (최초 1회만)
      if (!window.Kakao) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js';
          script.onload = () => resolve();
          script.onerror = () => reject();
          document.head.appendChild(script);
        });
      }

      if (!window.Kakao!.isInitialized()) {
        window.Kakao!.init(kakaoKey);
      }

      window.Kakao!.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: `《${summary.bookTitle}》 핵심 요약`,
          description: 'AI가 분석한 핵심 내용을 슬라이드로 확인하세요. 책 속의 빛을, 더 많은 사람에게.',
          // /book/[id] 형태면 책별 동적 OG 이미지 사용, 아니면 사이트 기본 OG 이미지
          imageUrl: url.includes('/book/') && !url.includes('?s=')
            ? `${url}/opengraph-image`
            : `${window.location.origin}/opengraph-image`,
          link: { mobileWebUrl: url, webUrl: url },
        },
        buttons: [
          { title: '슬라이드 보기', link: { mobileWebUrl: url, webUrl: url } },
          {
            title: '나도 만들어보기',
            link: {
              mobileWebUrl: `${window.location.origin}/book`,
              webUrl: `${window.location.origin}/book`,
            },
          },
        ],
      });
    } catch {
      // SDK 로드 실패 시 링크 복사로 대체
      await handleCopyLink();
    }
    setShowShareMenu(false);
  };

  // 페이스북 공유
  const handleShareFacebook = async () => {
    const url = await getShareUrl();
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      '_blank',
      'noopener,noreferrer,width=600,height=400'
    );
    setShowShareMenu(false);
  };

  // 현재 책 북마크 토글
  const handleBookmarkToggle = () => {
    if (isBookmarked(summary.bookTitle)) {
      removeBookmark(summary.bookTitle);
    } else {
      addBookmark(summary.bookTitle, summary.author);
    }
  };

  // 알라딘 TTB API로 책 링크 조회 후 새 탭으로 이동
  const handleAladinClick = async () => {
    if (isLoadingAladinLink) return;
    setIsLoadingAladinLink(true);
    setShowBuyMenu(false);
    try {
      const res = await fetch(`/api/book-link?title=${encodeURIComponent(summary.bookTitle)}`);
      const json = await res.json();
      window.open(json.url, '_blank', 'noopener,noreferrer');
    } catch {
      // API 오류 시 일반 알라딘 검색 페이지로 폴백
      window.open(
        `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(summary.bookTitle)}&SearchTarget=Book`,
        '_blank',
        'noopener,noreferrer'
      );
    } finally {
      setIsLoadingAladinLink(false);
    }
  };

  // CTA 슬라이드 인덱스 (isSharedView일 때만 존재)
  const isCTASlide = isSharedView && currentIndex === summary.slides.length;
  const currentSlide = isCTASlide ? null : summary.slides[currentIndex];

  // 아이콘 버튼 공통 스타일
  const iconBtn = (active: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.15)',
    background: active ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)',
    color: active ? '#ffffff' : 'rgba(255,255,255,0.7)',
    cursor: active ? 'wait' : 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
  });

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
      {/* 공유 뷰어 전용 상단 배너 — 외부에서 공유 링크로 진입한 방문자에게 표시 */}
      {isSharedView && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '9px 16px',
            background: 'linear-gradient(90deg, rgba(67,56,202,0.35), rgba(99,102,241,0.25))',
            borderBottom: '1px solid rgba(99,102,241,0.3)',
            flexShrink: 0,
            gap: '12px',
          }}
        >
          <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', lineHeight: 1.4 }}>
            ✨ 루멘북스가 30초 만에 만든 슬라이드예요
          </span>
          <a
            href="/book"
            style={{
              padding: '5px 13px',
              borderRadius: '7px',
              background: 'rgba(99,102,241,0.55)',
              border: '1px solid rgba(99,102,241,0.5)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 700,
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            나도 만들어보기 →
          </a>
        </div>
      )}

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
            gap: '6px',
            color: 'rgba(255,255,255,0.6)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
            padding: '6px 10px',
            borderRadius: '8px',
            transition: 'color 0.2s',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
        >
          {/* 모바일에서는 화살표만, PC에서는 전체 텍스트 */}
          {isMobile ? '←' : '← 다른 책 보기'}
        </button>

        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', flexShrink: 0 }}>
          {currentIndex + 1} / {totalSlides}
        </div>

        {/* 오른쪽: 액션 버튼들 (책 제목 제거 — 슬라이드에 이미 표시됨) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

          {/* 책 구매하기 버튼 */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowBuyMenu((v) => !v)}
              title="책 구매하기"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                height: '36px',
                // 모바일: 정사각형 아이콘 버튼, PC: 텍스트 포함
                padding: isMobile ? '0' : '0 12px',
                width: isMobile ? '36px' : 'auto',
                justifyContent: isMobile ? 'center' : 'flex-start',
                borderRadius: '8px',
                border: '1px solid rgba(251,191,36,0.4)',
                background: showBuyMenu
                  ? 'rgba(251,191,36,0.2)'
                  : 'rgba(251,191,36,0.08)',
                color: '#fbbf24',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'rgba(251,191,36,0.2)')
              }
              onMouseLeave={(e) =>
                !showBuyMenu &&
                (e.currentTarget.style.background = 'rgba(251,191,36,0.08)')
              }
            >
              <ShoppingCart style={{ width: '14px', height: '14px' }} />
              {/* 모바일에서는 아이콘만 표시 */}
              {!isMobile && '책 구매'}
            </button>

            {/* 구매처 드롭다운 — 알라딘(TTB 제휴)·YES24(링크프라이스 제휴) */}
            {showBuyMenu && (
              <>
                {/* 바깥 클릭 시 닫기용 투명 오버레이 */}
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 10,
                  }}
                  onClick={() => setShowBuyMenu(false)}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '44px',
                    right: 0,
                    background: '#18181b',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    padding: '6px',
                    zIndex: 20,
                    // 모바일: 화면 우측 여백 확보, PC: 최소 너비 보장
                    minWidth: isMobile ? '150px' : '160px',
                    maxWidth: 'calc(100vw - 24px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  }}
                >
                  <p
                    style={{
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.35)',
                      padding: '4px 10px 6px',
                      margin: 0,
                    }}
                  >
                    구매처 선택
                  </p>
                  {/* 알라딘 — TTB API로 정확한 상품 페이지 링크 조회 */}
                  <button
                    onClick={handleAladinClick}
                    disabled={isLoadingAladinLink}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: isLoadingAladinLink ? 'rgba(52,211,153,0.5)' : '#34d399',
                      background: 'transparent',
                      border: 'none',
                      cursor: isLoadingAladinLink ? 'wait' : 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => { if (!isLoadingAladinLink) e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {isLoadingAladinLink ? '링크 조회 중...' : '알라딘에서 구매 →'}
                  </button>

                  {/* YES24 — 링크프라이스 제휴 딥링크 (수익화) */}
                  <a
                    href={`https://linkmoa.kr/click.php?m=yes24&a=A100703183&l=9999&l_cd1=3&l_cd2=0&tu=${encodeURIComponent(`https://www.yes24.com/Product/Search?domain=BOOK&query=${encodeURIComponent(summary.bookTitle)}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setShowBuyMenu(false)}
                    style={{
                      display: 'block',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: 500,
                      color: '#f472b6',
                      textDecoration: 'none',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    YES24에서 구매 →
                  </a>
                </div>
              </>
            )}
          </div>

          {/* 공유 버튼 + 소셜 공유 드롭다운 */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={handleShare}
              title={isSharing ? '링크 생성 중...' : '공유하기'}
              disabled={isSharing}
              style={iconBtn(isSharing || showShareMenu)}
              onMouseEnter={(e) =>
                !isSharing && (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')
              }
              onMouseLeave={(e) =>
                !showShareMenu && (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')
              }
            >
              <Share2 style={{ width: '15px', height: '15px' }} />
            </button>

            {/* 소셜 공유 드롭다운 */}
            {showShareMenu && (
              <>
                {/* 바깥 클릭 시 닫기 */}
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  onClick={() => setShowShareMenu(false)}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '44px',
                    right: 0,
                    background: '#18181b',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    padding: '6px',
                    zIndex: 20,
                    minWidth: '160px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  }}
                >
                  <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', padding: '4px 10px 6px', margin: 0 }}>
                    공유하기
                  </p>
                  {/* 카카오톡 공유 */}
                  <button
                    onClick={handleShareKakao}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left',
                      padding: '8px 10px', borderRadius: '6px', fontSize: '13px',
                      fontWeight: 500, color: '#fde047', background: 'transparent',
                      border: 'none', cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    💬 카카오톡으로 공유 →
                  </button>
                  {/* 트위터(X) 공유 */}
                  <button
                    onClick={handleShareTwitter}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left',
                      padding: '8px 10px', borderRadius: '6px', fontSize: '13px',
                      fontWeight: 500, color: '#60a5fa', background: 'transparent',
                      border: 'none', cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    𝕏 (Twitter)에 공유 →
                  </button>
                  {/* 페이스북 공유 */}
                  <button
                    onClick={handleShareFacebook}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left',
                      padding: '8px 10px', borderRadius: '6px', fontSize: '13px',
                      fontWeight: 500, color: '#818cf8', background: 'transparent',
                      border: 'none', cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    Facebook에 공유 →
                  </button>
                  {/* 링크 복사 */}
                  <button
                    onClick={handleCopyLink}
                    style={{
                      display: 'block', width: '100%', textAlign: 'left',
                      padding: '8px 10px', borderRadius: '6px', fontSize: '13px',
                      fontWeight: 500,
                      color: shareToast ? '#4ade80' : 'rgba(255,255,255,0.75)',
                      background: 'transparent', border: 'none', cursor: 'pointer',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.07)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    {shareToast ? '✓ 링크 복사됨!' : '링크 복사 →'}
                  </button>
                </div>
              </>
            )}

            {/* 복사 완료 토스트 (드롭다운 닫힌 후에도 표시) */}
            {shareToast && !showShareMenu && (
              <div
                style={{
                  position: 'absolute', top: '44px', right: 0,
                  background: '#18181b', border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '8px', padding: '6px 12px', fontSize: '12px',
                  color: '#4ade80', whiteSpace: 'nowrap', zIndex: 10,
                }}
              >
                링크 복사됨!
              </div>
            )}
          </div>

          {/* 북마크 버튼 */}
          <button
            onClick={handleBookmarkToggle}
            title={isBookmarked(summary.bookTitle) ? '북마크 해제' : '북마크 추가'}
            style={{
              ...iconBtn(false),
              color: isBookmarked(summary.bookTitle) ? '#fbbf24' : 'rgba(255,255,255,0.7)',
              border: isBookmarked(summary.bookTitle)
                ? '1px solid rgba(251,191,36,0.4)'
                : '1px solid rgba(255,255,255,0.15)',
              background: isBookmarked(summary.bookTitle)
                ? 'rgba(251,191,36,0.12)'
                : 'rgba(255,255,255,0.06)',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = isBookmarked(summary.bookTitle)
                ? 'rgba(251,191,36,0.2)'
                : 'rgba(255,255,255,0.12)')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = isBookmarked(summary.bookTitle)
                ? 'rgba(251,191,36,0.12)'
                : 'rgba(255,255,255,0.06)')
            }
          >
            {isBookmarked(summary.bookTitle) ? (
              <BookmarkCheck style={{ width: '15px', height: '15px' }} />
            ) : (
              <Bookmark style={{ width: '15px', height: '15px' }} />
            )}
          </button>

          {/* 현재 슬라이드 PNG 저장 */}
          <button
            onClick={handleSave}
            disabled={isSaving}
            title="현재 슬라이드 이미지로 저장"
            style={iconBtn(isSaving)}
            onMouseEnter={(e) =>
              !isSaving &&
              (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')
            }
          >
            <Download style={{ width: '15px', height: '15px' }} />
          </button>

          {/* 전체 슬라이드 이미지 ZIP 저장 — 모바일에서 숨김 */}
          {!isMobile && (
            <button
              onClick={handleExportZip}
              disabled={isExportingZip}
              title="전체 슬라이드 이미지 ZIP 저장"
              style={iconBtn(isExportingZip)}
              onMouseEnter={(e) =>
                !isExportingZip &&
                (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')
              }
            >
              <Images style={{ width: '15px', height: '15px' }} />
            </button>
          )}

          {/* 전체 슬라이드 PDF 내보내기 — 모바일에서 숨김 */}
          {!isMobile && (
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              title="전체 슬라이드 PDF로 저장"
              style={iconBtn(isExportingPdf)}
              onMouseEnter={(e) =>
                !isExportingPdf &&
                (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')
              }
            >
              <FileDown style={{ width: '15px', height: '15px' }} />
            </button>
          )}
        </div>
      </div>

      {/* PDF 생성용 숨겨진 렌더링 컨테이너 — 화면 밖에 고정 크기로 배치 */}
      <div
        ref={pdfContainerRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-9999px',
          top: 0,
          zIndex: -1,
          pointerEvents: 'none',
        }}
      >
        {summary.slides.map((slide) => (
          <div
            key={slide.id}
            style={{
              width: '1280px',
              height: '720px',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: '0',
            }}
          >
            <SlideCard
              slide={slide}
              coverImageUrl={
                slide.type === 'cover' ? summary.coverImageUrl : undefined
              }
              theme={summary.theme}
            />
          </div>
        ))}
      </div>

      {/* 슬라이드 영역 */}
      <div
        style={{ flex: 1, position: 'relative', overflow: 'hidden', padding: '0 16px 12px' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={isCTASlide ? 'cta' : currentSlide!.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            style={{ position: 'absolute', inset: 0, padding: '0 16px 12px' }}
            ref={slideRef}
          >
            {isCTASlide ? (
              /* 공유 페이지 마지막 CTA 슬라이드 */
              <div style={{ width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden',
                background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #4338ca 100%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: '20px', padding: '40px', textAlign: 'center',
              }}>
                <div style={{ fontSize: '52px' }}>✨</div>
                <h2 style={{ color: '#ffffff', fontSize: 'clamp(22px, 4vw, 40px)',
                  fontWeight: 800, lineHeight: 1.2, margin: 0 }}>
                  나만의 책도<br/>슬라이드로 만들어보세요
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 'clamp(14px, 2vw, 18px)',
                  maxWidth: '400px', lineHeight: 1.6, margin: 0 }}>
                  완전 무료예요.<br/>
                  책 제목만 입력하면 AI가 30초 안에<br/>
                  핵심을 슬라이드로 정리해드려요.
                </p>
                <a href="/book" style={{
                  display: 'inline-block', padding: '14px 36px', borderRadius: '12px',
                  background: '#ffffff', color: '#4338ca', fontWeight: 800,
                  fontSize: 'clamp(15px, 2vw, 18px)', textDecoration: 'none',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)', marginTop: '8px',
                }}>
                  🚀 지금 바로 만들어보기
                </a>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px', margin: 0 }}>
                  lumenbooks.kr
                </p>
              </div>
            ) : (
              <SlideCard
                slide={currentSlide!}
                coverImageUrl={
                  currentSlide!.type === 'cover' ? summary.coverImageUrl : undefined
                }
              />
            )}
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
            color:
              currentIndex === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)',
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

        {/* 도트 인디케이터 (CTA 슬라이드 포함) */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {Array.from({ length: totalSlides }).map((_, i) => (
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
                background:
                  i === currentIndex ? '#ffffff' : 'rgba(255,255,255,0.25)',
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
          disabled={currentIndex === totalSlides - 1}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.15)',
            background:
              currentIndex === totalSlides - 1
                ? 'transparent'
                : 'rgba(255,255,255,0.08)',
            color:
              currentIndex === totalSlides - 1
                ? 'rgba(255,255,255,0.2)'
                : 'rgba(255,255,255,0.8)',
            cursor:
              currentIndex === totalSlides - 1 ? 'not-allowed' : 'pointer',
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

      {/* ZIP 저장 진행 오버레이 */}
      {isExportingZip && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            zIndex: 100,
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '3px solid rgba(255,255,255,0.15)',
              borderTopColor: '#ffffff',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
            이미지 저장 중...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* PDF 내보내기 진행 오버레이 */}
      {isExportingPdf && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            zIndex: 100,
          }}
        >
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '3px solid rgba(255,255,255,0.15)',
              borderTopColor: '#ffffff',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px' }}>
            PDF 생성 중...
          </p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}
