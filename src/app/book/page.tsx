'use client';

import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { BookSummary, BookPageState, Language } from '@/types/slides';
import type { GenerateResponse } from '@/types/slides';
import type { ThemeName } from '@/lib/themes';
import BookInputForm from '@/components/lumen/BookInputForm';
import SlideViewer from '@/components/lumen/SlideViewer';
import { useBookHistory } from '@/hooks/useBookHistory';
import { decodeSummary } from '@/lib/share';

// 로딩 중 순서대로 표시할 단계 메시지
const LOADING_STEPS = [
  '책 정보를 분석하는 중...',
  '핵심 내용을 추출하는 중...',
  '슬라이드를 구성하는 중...',
  '마무리 작업 중...',
];

function LoadingState({ bookTitle }: { bookTitle: string }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  // 2.5초마다 다음 단계로 넘어감
  useEffect(() => {
    const stepTimer = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, LOADING_STEPS.length - 1));
    }, 2500);
    return () => clearInterval(stepTimer);
  }, []);

  // 프로그레스 바를 10초 동안 90%까지 채움
  useEffect(() => {
    const progressTimer = setInterval(() => {
      setProgress((p) => Math.min(p + 1, 90));
    }, 100);
    return () => clearInterval(progressTimer);
  }, []);

  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex w-full max-w-sm flex-col items-center gap-6 text-center"
    >
      {/* 바운스 애니메이션 */}
      <div className="flex gap-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="size-3 rounded-full bg-primary"
            animate={{ y: [0, -12, 0] }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* 책 제목 */}
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">
          &ldquo;{bookTitle}&rdquo;
        </p>
        {/* 단계별 메시지 전환 애니메이션 */}
        <AnimatePresence mode="wait">
          <motion.p
            key={stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="text-sm text-muted-foreground"
          >
            {LOADING_STEPS[stepIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* 프로그레스 바 */}
      <div className="w-full rounded-full bg-muted h-1.5 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          style={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
    </motion.div>
  );
}

export default function BookPage() {
  const [state, setState] = useState<BookPageState>('INPUT');
  const [summary, setSummary] = useState<BookSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentTitle, setCurrentTitle] = useState('');
  const { addToHistory } = useBookHistory();

  // 마운트 시 URL 파라미터를 읽어 공유된 슬라이드 복원
  // ?id=XXXXXXXX  → 새 방식: Redis에서 불러오기
  // ?s=BASE64...  → 구 방식: URL 디코딩 (하위 호환)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // 새 방식: 짧은 ID로 서버에서 불러오기
    const shareId = params.get('id');
    if (shareId) {
      setState('LOADING');
      setCurrentTitle('공유된 슬라이드');
      fetch(`/api/share/${shareId}`)
        .then((r) => r.json())
        .then((json) => {
          if (json.success && json.data) {
            setSummary(json.data);
            setCurrentTitle(json.data.title || '공유된 슬라이드');
            setState('SLIDES');
          } else {
            setError('공유 링크가 만료되었거나 존재하지 않습니다.');
            setState('INPUT');
          }
        })
        .catch(() => {
          setError('공유 링크를 불러오는 중 오류가 발생했습니다.');
          setState('INPUT');
        });
      window.history.replaceState(null, '', '/book');
      return;
    }

    // 구 방식: URL에 인코딩된 요약 데이터 (하위 호환)
    const encoded = params.get('s');
    if (!encoded) return;
    const decoded = decodeSummary(encoded);
    if (decoded) {
      setSummary(decoded);
      setState('SLIDES');
    }
  }, []);

  const handleSubmit = async (
    bookTitle: string,
    options: { theme: ThemeName; language: Language; author?: string } = { theme: 'cosmic', language: 'ko' }
  ) => {
    setState('LOADING');
    setCurrentTitle(bookTitle);
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookTitle,
          theme: options.theme,
          language: options.language,
          // 저자 정보가 있을 때만 포함 (동명이책 구분)
          ...(options.author ? { author: options.author } : {}),
        }),
      });

      const json: GenerateResponse = await res.json();

      if (!json.success || !json.data) {
        setError(json.error ?? '알 수 없는 오류가 발생했습니다.');
        setState('INPUT');
        return;
      }

      // 성공 시 히스토리에 저장
      addToHistory(bookTitle);
      setSummary(json.data);
      setState('SLIDES');

      // URL에 ?s= 파라미터 없이 깔끔하게 유지 (공유는 SlideViewer에서 처리)
      window.history.replaceState(null, '', '/book');
    } catch {
      setError('네트워크 오류가 발생했습니다. 다시 시도해주세요.');
      setState('INPUT');
    }
  };

  const handleClose = () => {
    setState('INPUT');
    setSummary(null);
    setError(null);
    // 슬라이드 뷰어 닫을 때 URL 파라미터 제거
    window.history.replaceState(null, '', '/book');
  };

  if (state === 'SLIDES' && summary) {
    return <SlideViewer summary={summary} onClose={handleClose} />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <AnimatePresence mode="wait">
        {state === 'INPUT' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex w-full flex-col items-center gap-4"
          >
            {error && (
              <div className="w-full max-w-md rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <BookInputForm onSubmit={handleSubmit} />
          </motion.div>
        )}
        {state === 'LOADING' && <LoadingState bookTitle={currentTitle} />}
      </AnimatePresence>
    </div>
  );
}
