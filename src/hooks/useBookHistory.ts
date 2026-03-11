'use client';

import { useState, useEffect, useCallback } from 'react';

export interface HistoryItem {
  title: string;   // 책 제목
  savedAt: number; // 저장 시각 (timestamp)
}

const STORAGE_KEY = 'lumen_book_history';
const MAX_ITEMS = 5;

export function useBookHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // 로컬스토리지에서 히스토리 불러오기
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw) as HistoryItem[]);
    } catch {
      // 파싱 실패 시 무시
    }
  }, []);

  // 책 제목을 히스토리에 저장 (중복 제거 후 맨 앞에 추가)
  const addToHistory = useCallback((title: string) => {
    setHistory((prev) => {
      const deduped = prev.filter((item) => item.title !== title);
      const updated = [{ title, savedAt: Date.now() }, ...deduped].slice(0, MAX_ITEMS);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // 저장 실패 시 무시
      }
      return updated;
    });
  }, []);

  // 히스토리 전체 삭제
  const clearHistory = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  }, []);

  return { history, addToHistory, clearHistory };
}
