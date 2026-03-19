'use client';

import { useRouter } from 'next/navigation';
import type { BookSummary } from '@/types/slides';
import SlideViewer from '@/components/lumen/SlideViewer';

interface SharedSlidesClientProps {
  summary: BookSummary | null;
}

// 공유 링크로 진입한 슬라이드 뷰어 — 데이터 없으면 책 검색 페이지로 안내
export default function SharedSlidesClient({ summary }: SharedSlidesClientProps) {
  const router = useRouter();

  const handleClose = () => {
    router.push('/book');
  };

  if (!summary) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="space-y-2">
          <p className="text-xl font-semibold text-foreground">
            공유 링크가 만료되었습니다
          </p>
          <p className="text-sm text-muted-foreground">
            공유 링크는 30일 후 자동으로 만료됩니다.
          </p>
        </div>
        <button
          onClick={handleClose}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-80"
        >
          새 책 요약하기
        </button>
      </div>
    );
  }

  return <SlideViewer summary={summary} onClose={handleClose} isSharedView />;
}
