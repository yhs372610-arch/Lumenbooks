import type { BookSummary } from '@/types/slides';

// BookSummary를 URL-safe base64로 인코딩 (유니코드 안전)
export function encodeSummary(summary: BookSummary): string {
  const json = JSON.stringify(summary);
  const bytes = new TextEncoder().encode(json);
  const binary = Array.from(bytes)
    .map((b) => String.fromCharCode(b))
    .join('');
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// URL-safe base64를 BookSummary로 디코딩
export function decodeSummary(encoded: string): BookSummary | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as BookSummary;
  } catch {
    return null;
  }
}
