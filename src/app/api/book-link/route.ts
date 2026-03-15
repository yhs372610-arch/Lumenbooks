// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';

// 알라딘 TTB API 응답 타입
interface AladinItem {
  title: string;
  link: string;
  author: string;
  isbn13: string;
}

interface AladinResponse {
  totalResults?: number;
  item?: AladinItem[];
}

// GET /api/book-link?title=원칙
// 알라딘 TTB API로 책을 검색 후, TTB 수익 링크 반환
export async function GET(req: NextRequest) {
  const title = req.nextUrl.searchParams.get('title');
  if (!title) {
    return NextResponse.json({ error: 'title 파라미터가 필요합니다.' }, { status: 400 });
  }

  const ttbKey = process.env.ALADIN_TTB_KEY;
  if (!ttbKey) {
    // TTB 키 미설정 시 일반 검색 URL로 폴백
    const fallback = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(title)}&SearchTarget=Book`;
    return NextResponse.json({ url: fallback });
  }

  try {
    // 알라딘 TTB 검색 API 호출 (제목 기준, 도서 한정)
    const apiUrl =
      `https://www.aladin.co.kr/ttb/api/ItemSearch.aspx` +
      `?ttbkey=${ttbKey}` +
      `&Query=${encodeURIComponent(title)}` +
      `&QueryType=Title` +
      `&SearchTarget=Book` +
      `&MaxResults=1` +
      `&output=js` +
      `&Version=20131101`;

    const res = await fetch(apiUrl);
    const text = await res.text();

    // output=js 응답은 콜백 없는 순수 JSON
    const data: AladinResponse = JSON.parse(text);

    if (data.item && data.item.length > 0) {
      // 첫 번째 검색 결과의 TTB 링크 반환
      return NextResponse.json({ url: data.item[0].link });
    }

    // 검색 결과 없을 시 알라딘 검색 페이지로 폴백
    const fallback = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(title)}&SearchTarget=Book`;
    return NextResponse.json({ url: fallback });
  } catch {
    // API 오류 시 알라딘 검색 페이지로 폴백
    const fallback = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(title)}&SearchTarget=Book`;
    return NextResponse.json({ url: fallback });
  }
}
