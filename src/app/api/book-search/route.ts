// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';

// 책 검색 결과 공통 타입
interface BookSearchResult {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
}

// 알라딘 API 응답 타입
interface AladinSearchItem {
  title: string;
  author: string;
  cover: string;
  isbn13: string;
  isbn: string;
}

interface AladinSearchResponse {
  totalResults?: number;
  item?: AladinSearchItem[];
}

// 알라딘 저자 문자열 파싱
// 예: "제임스 클리어 (지은이), 이한이 (옮긴이)" → ["제임스 클리어", "이한이"]
function parseAladinAuthors(authorStr: string): string[] {
  return authorStr
    .split(',')
    .map((a) => a.replace(/\s*\([^)]*\)/g, '').trim())
    .filter(Boolean);
}

// GET /api/book-search?q=검색어
// 알라딘 TTB API 우선 검색, 키 없을 시 Open Library 폴백
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q');

  if (!q || q.trim().length < 2) {
    return NextResponse.json([]);
  }

  const ttbKey = process.env.ALADIN_TTB_KEY;

  // ── 알라딘 TTB ItemSearch API (한국 도서 데이터베이스) ──────────────
  if (ttbKey) {
    try {
      const apiUrl =
        `https://www.aladin.co.kr/ttb/api/ItemSearch.aspx` +
        `?ttbkey=${ttbKey}` +
        `&Query=${encodeURIComponent(q)}` +
        `&QueryType=Keyword` +   // 키워드 검색 (제목+저자 동시)
        `&SearchTarget=Book` +
        `&MaxResults=10` +
        `&output=js` +
        `&Version=20131101` +
        `&Cover=Big`;            // 표지 이미지 포함

      const res = await fetch(apiUrl);
      const text = await res.text();
      const data: AladinSearchResponse = JSON.parse(text);

      if (data.item && data.item.length > 0) {
        const results: BookSearchResult[] = data.item.map((item) => ({
          id: item.isbn13 || item.isbn || crypto.randomUUID(),
          title: item.title,
          authors: item.author ? parseAladinAuthors(item.author) : [],
          thumbnail: item.cover || undefined,
        }));
        return NextResponse.json(results);
      }
    } catch {
      // 알라딘 API 실패 시 Open Library로 폴백
    }
  }

  // ── Open Library API 폴백 (무료, CORS 허용) ───────────────────────
  try {
    const url =
      `https://openlibrary.org/search.json` +
      `?q=${encodeURIComponent(q)}` +
      `&limit=10` +
      `&fields=key,title,author_name,cover_i`;

    const res = await fetch(url);
    if (!res.ok) return NextResponse.json([]);

    const data = (await res.json()) as {
      docs?: {
        key: string;
        title?: string;
        author_name?: string[];
        cover_i?: number;
      }[];
    };

    const results: BookSearchResult[] = (data.docs ?? [])
      .filter((doc) => doc.title)
      .map((doc) => ({
        id: doc.key,
        title: doc.title ?? '',
        authors: doc.author_name ?? [],
        thumbnail: doc.cover_i
          ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-S.jpg`
          : undefined,
      }));

    return NextResponse.json(results);
  } catch {
    return NextResponse.json([]);
  }
}
