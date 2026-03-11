'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { BookSummary, BookPageState } from '@/types/slides';
import type { GenerateResponse } from '@/types/slides';
import BookInputForm from '@/components/lumen/BookInputForm';
import SlideViewer from '@/components/lumen/SlideViewer';

function LoadingState() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center gap-6"
    >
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
      <p className="text-muted-foreground text-sm">AI가 분석 중입니다...</p>
    </motion.div>
  );
}

export default function BookPage() {
  const [state, setState] = useState<BookPageState>('INPUT');
  const [summary, setSummary] = useState<BookSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (bookTitle: string) => {
    setState('LOADING');
    setError(null);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookTitle }),
      });

      const json: GenerateResponse = await res.json();

      if (!json.success || !json.data) {
        setError(json.error ?? '알 수 없는 오류가 발생했습니다.');
        setState('INPUT');
        return;
      }

      setSummary(json.data);
      setState('SLIDES');
    } catch {
      setError('네트워크 오류가 발생했습니다. 다시 시도해주세요.');
      setState('INPUT');
    }
  };

  const handleClose = () => {
    setState('INPUT');
    setSummary(null);
    setError(null);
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
        {state === 'LOADING' && <LoadingState />}
      </AnimatePresence>
    </div>
  );
}
