'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, History, X } from 'lucide-react';
import { useBookHistory } from '@/hooks/useBookHistory';

interface BookInputFormProps {
  onSubmit: (bookTitle: string) => void;
  isLoading?: boolean;
}

// 빠른 선택용 추천 책 목록
const SUGGESTED = ['Atomic Habits', 'Deep Work', '사피엔스', '넛지'];

export default function BookInputForm({ onSubmit, isLoading }: BookInputFormProps) {
  const [bookTitle, setBookTitle] = useState('');
  const [error, setError] = useState('');
  const { history, clearHistory } = useBookHistory();

  const handleSubmit = () => {
    const trimmed = bookTitle.trim();
    if (!trimmed) {
      setError('책 제목을 입력해주세요.');
      return;
    }
    if (trimmed.length > 200) {
      setError('책 제목이 너무 깁니다. (최대 200자)');
      return;
    }
    setError('');
    onSubmit(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
  };

  // 책 제목 클릭 시 입력창에 채우기
  const selectTitle = (title: string) => {
    setBookTitle(title);
    setError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={{ width: '100%', maxWidth: '520px' }}
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <BookOpen className="size-8 text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            책 제목을 입력하세요
          </h1>
          <p className="text-muted-foreground">
            AI가 핵심 내용을 아름다운 슬라이드로 요약해드립니다
          </p>
        </div>

        {/* 입력창 + 버튼 */}
        <div className="flex w-full flex-col gap-3">
          <div className="flex w-full gap-2">
            <Input
              value={bookTitle}
              onChange={(e) => {
                setBookTitle(e.target.value);
                if (error) setError('');
              }}
              onKeyDown={handleKeyDown}
              placeholder="예: Atomic Habits, 원칙, 사피엔스..."
              className="flex-1 text-base"
              disabled={isLoading}
              autoFocus
            />
            <Button
              onClick={handleSubmit}
              disabled={isLoading || !bookTitle.trim()}
              size="default"
              className="px-6"
            >
              요약하기
            </Button>
          </div>
          {error && (
            <p className="text-sm text-destructive text-left">{error}</p>
          )}
        </div>

        {/* 추천 책 빠른 선택 */}
        <div className="flex flex-wrap justify-center gap-2">
          {SUGGESTED.map((title) => (
            <button
              key={title}
              onClick={() => selectTitle(title)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {title}
            </button>
          ))}
        </div>

        {/* 최근 검색 히스토리 */}
        {history.length > 0 && (
          <div className="w-full">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <History className="size-3.5" />
                최근 요약한 책
              </div>
              <button
                onClick={clearHistory}
                className="flex items-center gap-1 text-xs text-muted-foreground/60 transition-colors hover:text-muted-foreground"
              >
                <X className="size-3" />
                전체 삭제
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {history.map((item) => (
                <button
                  key={item.savedAt}
                  onClick={() => selectTitle(item.title)}
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5 text-left"
                >
                  <span className="font-medium text-foreground">{item.title}</span>
                  <span className="text-xs text-muted-foreground/60 ml-2 shrink-0">
                    {new Date(item.savedAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
