// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

export interface PopularBook {
  title: string;
  count: number;
}

// GET /api/stats/popular — 인기 책 랭킹 상위 10개 반환
export async function GET() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return NextResponse.json({ books: [] });
  }

  try {
    const redis = new Redis({ url, token });
    // score(공유 횟수) 내림차순으로 상위 10개 조회 (rev=true)
    const results = await redis.zrange('lumen:popular', 0, 9, { rev: true, withScores: true }) as (string | number)[];

    // withScores=true 응답: [title1, score1, title2, score2, ...] 형식
    const books: PopularBook[] = [];
    for (let i = 0; i < results.length; i += 2) {
      const title = String(results[i]);
      const count = Number(results[i + 1]);
      if (title && !isNaN(count)) {
        books.push({ title, count });
      }
    }

    return NextResponse.json({ books }, {
      headers: {
        // 5분 캐시 (자주 바뀌지 않으므로)
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  } catch {
    return NextResponse.json({ books: [] });
  }
}
