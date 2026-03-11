'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen } from 'lucide-react';

interface BookInputFormProps {
  onSubmit: (bookTitle: string) => void;
  isLoading?: boolean;
}

export default function BookInputForm({ onSubmit, isLoading }: BookInputFormProps) {
  const [bookTitle, setBookTitle] = useState('');
  const [error, setError] = useState('');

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

        <div className="flex flex-wrap justify-center gap-2">
          {['Atomic Habits', 'Deep Work', '사피엔스', '넛지'].map((title) => (
            <button
              key={title}
              onClick={() => {
                setBookTitle(title);
                setError('');
              }}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {title}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
