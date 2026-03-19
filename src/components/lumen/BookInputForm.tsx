'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, History, X, Search, Loader2, Bookmark } from 'lucide-react';
import { useBookHistory } from '@/hooks/useBookHistory';
import { useBookmarks } from '@/hooks/useBookmarks';
import { THEME_META, type ThemeName } from '@/lib/themes';
import type { Language } from '@/types/slides';

interface BookInputFormProps {
  onSubmit: (bookTitle: string, options: { theme: ThemeName; language: Language; author?: string }) => void;
  isLoading?: boolean;
}

// 빠른 선택용 추천 책 목록
const SUGGESTED = ['Atomic Habits', 'Deep Work', '사피엔스', '넛지'];

// 책 검색 결과 타입
interface BookSearchResult {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
}

// /api/book-search 호출 (알라딘 우선, Open Library 폴백)
async function searchBooks(query: string, signal: AbortSignal): Promise<BookSearchResult[]> {
  if (!query.trim()) return [];
  const res = await fetch(
    `/api/book-search?q=${encodeURIComponent(query)}`,
    { signal }
  );
  if (!res.ok) return [];
  return res.json() as Promise<BookSearchResult[]>;
}

export default function BookInputForm({ onSubmit, isLoading }: BookInputFormProps) {
  const [bookTitle, setBookTitle] = useState('');
  const [author, setAuthor] = useState('');
  // 드롭다운에서 자동으로 저자가 채워졌는지 여부 (자동 채움 표시용)
  const [authorAutoFilled, setAuthorAutoFilled] = useState(false);
  const [error, setError] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<ThemeName>('cosmic');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('ko');

  // 검색 드롭다운 상태
  const [searchResults, setSearchResults] = useState<BookSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const { history, clearHistory } = useBookHistory();
  const { bookmarks, clearBookmarks } = useBookmarks();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 이전 API 요청을 취소하기 위한 AbortController
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 드롭다운 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 한국어 문자(가-힣) 포함 여부로 언어 자동 감지
  const detectLanguage = useCallback((text: string): Language | null => {
    const hasKorean = /[\uAC00-\uD7A3\u3131-\u3163\u314F-\u3163]/.test(text);
    if (hasKorean) return 'ko';
    // 영문만 있을 때 (한국어 없고 2글자 이상)
    if (text.trim().length >= 2 && /^[A-Za-z\s.,'\-:!?0-9]+$/.test(text.trim())) return 'en';
    return null; // 감지 불가 (짧은 입력 등)
  }, []);

  // 입력 변경 시 책 검색 (디바운스 300ms, /api/book-search 호출)
  const handleInputChange = useCallback((value: string) => {
    setBookTitle(value);
    if (error) setError('');

    // 언어 자동 감지 후 선택 언어 업데이트
    const detected = detectLanguage(value);
    if (detected) setSelectedLanguage(detected);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim() || value.trim().length < 2) {
      setShowDropdown(false);
      setSearchResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      // 이전 요청이 진행 중이면 취소
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();
      const signal = abortRef.current.signal;

      setIsSearching(true);
      try {
        const results = await searchBooks(value, signal);
        setSearchResults(results);
        // 결과가 있거나 결과가 없을 때 모두 드롭다운 표시 (안내 메시지 제공)
        setShowDropdown(true);
      } catch (err) {
        // 취소된 요청은 무시 (AbortError)
        if ((err as Error).name === 'AbortError') return;
        // 그 외 검색 실패 시 드롭다운 미표시
        setShowDropdown(false);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  }, [error, detectLanguage]);

  // 드롭다운에서 책 선택 — 제목과 저자 동시에 채움, 언어 자동 감지
  const selectBook = (title: string, authors: string[]) => {
    setBookTitle(title);
    setShowDropdown(false);
    setError('');
    // 저자 정보가 있으면 첫 번째 저자를 자동으로 채움
    if (authors.length > 0) {
      setAuthor(authors[0]);
      setAuthorAutoFilled(true);
    }
    // 선택된 책 제목으로 언어 자동 감지
    const detected = detectLanguage(title);
    if (detected) setSelectedLanguage(detected);
  };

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
    setShowDropdown(false);
    const trimmedAuthor = author.trim();
    onSubmit(trimmed, {
      theme: selectedTheme,
      language: selectedLanguage,
      // 저자 입력값이 있을 때만 전달
      ...(trimmedAuthor ? { author: trimmedAuthor } : {}),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') setShowDropdown(false);
  };

  // 추천 책·히스토리 클릭 시 제목만 채우기 (저자 초기화)
  const selectTitle = (title: string) => {
    setBookTitle(title);
    setAuthor('');
    setAuthorAutoFilled(false);
    setError('');
    setShowDropdown(false);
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

        {/* 입력창 + 검색 드롭다운 */}
        <div className="flex w-full flex-col gap-3">
          <div className="relative flex w-full gap-2" ref={containerRef}>
            <div className="relative flex-1">
              <Input
                value={bookTitle}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                placeholder="예: Atomic Habits, 원칙, 사피엔스..."
                className="flex-1 text-base pr-8"
                disabled={isLoading}
                autoFocus
              />
              {/* 검색 중 로딩 인디케이터 */}
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                {isSearching ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : bookTitle ? (
                  <Search className="size-4 opacity-40" />
                ) : null}
              </div>

              {/* 검색 결과 드롭다운 */}
              {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg border border-border bg-background shadow-lg overflow-hidden">
                  {searchResults.length > 0 ? (
                    searchResults.map((book) => (
                      <button
                        key={book.id}
                        onMouseDown={(e) => { e.preventDefault(); selectBook(book.title, book.authors); }}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-primary/5 transition-colors border-b border-border/50 last:border-0"
                      >
                        {/* 책 표지 썸네일 */}
                        <div className="shrink-0 w-8 h-11 rounded overflow-hidden bg-muted flex items-center justify-center">
                          {book.thumbnail ? (
                            <Image
                              src={book.thumbnail}
                              alt={book.title}
                              width={32}
                              height={44}
                              className="object-cover w-full h-full"
                              unoptimized
                            />
                          ) : (
                            <BookOpen className="size-4 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{book.title}</div>
                          {book.authors.length > 0 && (
                            <div className="text-xs text-muted-foreground truncate">
                              {book.authors.slice(0, 2).join(', ')}
                            </div>
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    /* 검색 결과 없을 때 안내 */
                    <div className="flex items-start gap-2.5 px-3 py-3">
                      <Search className="size-3.5 text-muted-foreground/60 mt-0.5 shrink-0" />
                      <div className="text-xs text-muted-foreground leading-relaxed">
                        <span className="font-medium text-foreground/70">검색 결과 없음</span>
                        <br />
                        제목을 좀 더 정확하게 입력하거나, 영문 제목으로도 시도해보세요.
                        <br />
                        <span className="text-muted-foreground/60">예: 사피엔스 → <span className="font-medium">Sapiens</span></span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isLoading || !bookTitle.trim()}
              size="default"
              className="px-6 shrink-0"
            >
              요약하기
            </Button>
          </div>

          {/* 저자 입력 필드 — 드롭다운 선택 시 자동 채워짐, 직접 입력도 가능 */}
          <div className="relative flex items-center gap-2">
            <Input
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                setAuthorAutoFilled(false);
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(); }}
              placeholder="저자 (선택사항) — 동명이책 구분에 도움이 돼요"
              className="flex-1 text-sm"
              disabled={isLoading}
            />
            {/* 자동 채움 배지 + 초기화 버튼 */}
            {author && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {authorAutoFilled && (
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                    style={{ background: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--primary))' }}>
                    자동입력
                  </span>
                )}
                <button
                  onMouseDown={(e) => { e.preventDefault(); setAuthor(''); setAuthorAutoFilled(false); }}
                  className="text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                  tabIndex={-1}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-destructive text-left">{error}</p>
          )}
        </div>

        {/* ── 옵션 영역 ────────────────────────────────────── */}
        <div className="flex w-full flex-col gap-4">

          {/* 요약 언어 선택 (책 제목 입력 시 자동 감지) */}
          <div className="flex w-full items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">요약 언어</span>
              {bookTitle.trim().length >= 2 && (
                <span className="text-[10px] text-muted-foreground/50">(자동감지)</span>
              )}
            </div>
            <div className="flex rounded-lg border border-border overflow-hidden">
              {(['ko', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className="px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    background: selectedLanguage === lang ? 'hsl(var(--primary))' : 'transparent',
                    color: selectedLanguage === lang ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  }}
                >
                  {lang === 'ko' ? '한국어' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {/* 슬라이드 테마 선택 */}
          <div className="flex w-full items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">슬라이드 테마</span>
            <div className="flex gap-2">
              {(Object.entries(THEME_META) as [ThemeName, typeof THEME_META[ThemeName]][]).map(([name, meta]) => (
                <button
                  key={name}
                  onClick={() => setSelectedTheme(name)}
                  title={meta.label}
                  className="flex flex-col items-center gap-1 group"
                >
                  {/* 테마 컬러 프리뷰 원 */}
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: meta.previewGradient,
                      boxShadow: selectedTheme === name
                        ? '0 0 0 2px hsl(var(--background)), 0 0 0 4px hsl(var(--primary))'
                        : '0 0 0 2px transparent',
                      transition: 'box-shadow 0.15s',
                    }}
                  />
                  <span
                    className="text-[10px] transition-colors"
                    style={{
                      color: selectedTheme === name ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                      fontWeight: selectedTheme === name ? 600 : 400,
                    }}
                  >
                    {meta.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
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

        {/* 즐겨찾기 북마크 목록 */}
        {bookmarks.length > 0 && (
          <div className="w-full">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Bookmark className="size-3.5" />
                즐겨찾기
              </div>
              <button
                onClick={clearBookmarks}
                className="flex items-center gap-1 text-xs text-muted-foreground/60 transition-colors hover:text-muted-foreground"
              >
                <X className="size-3" />
                전체 삭제
              </button>
            </div>
            <div className="flex flex-col gap-1">
              {bookmarks.map((item) => (
                <button
                  key={item.savedAt}
                  onClick={() => selectTitle(item.title)}
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5 text-left"
                >
                  <div className="flex flex-col min-w-0">
                    <span className="font-medium text-foreground truncate">{item.title}</span>
                    {item.author && (
                      <span className="text-xs text-muted-foreground/70 truncate">{item.author}</span>
                    )}
                  </div>
                  <Bookmark className="size-3 text-amber-400 ml-2 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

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
