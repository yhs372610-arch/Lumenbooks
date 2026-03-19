'use client';

import { useState, useEffect, useCallback } from 'react';

// 북마크 아이템 타입
export interface BookmarkItem {
  title: string;   // 책 제목
  author?: string; // 저자 (선택)
  savedAt: number; // 저장 시각 (timestamp)
}

const STORAGE_KEY = 'lumen_bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);

  // 로컬스토리지에서 북마크 불러오기
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setBookmarks(JSON.parse(raw) as BookmarkItem[]);
    } catch {
      // 파싱 실패 시 무시
    }
  }, []);

  // 북마크 추가 (중복 방지)
  const addBookmark = useCallback((title: string, author?: string) => {
    setBookmarks((prev) => {
      if (prev.some((b) => b.title === title)) return prev;
      const updated = [{ title, author, savedAt: Date.now() }, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // 저장 실패 시 무시
      }
      return updated;
    });
  }, []);

  // 북마크 제거
  const removeBookmark = useCallback((title: string) => {
    setBookmarks((prev) => {
      const updated = prev.filter((b) => b.title !== title);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // 삭제 실패 시 무시
      }
      return updated;
    });
  }, []);

  // 특정 책 북마크 여부 확인
  const isBookmarked = useCallback(
    (title: string) => bookmarks.some((b) => b.title === title),
    [bookmarks]
  );

  // 전체 북마크 삭제
  const clearBookmarks = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setBookmarks([]);
  }, []);

  return { bookmarks, addBookmark, removeBookmark, isBookmarked, clearBookmarks };
}
