// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import type { BookSummary } from '@/types/slides';

// 공유 링크 유효 기간: 30일
const TTL_SECONDS = 30 * 24 * 60 * 60;

// Web Crypto API로 랜덤 8자리 ID 생성 (Edge Runtime 지원)
function generateId(length = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => chars[b % chars.length]).join('');
}

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

// POST /api/share — 요약 저장 후 짧은 ID 반환
export async function POST(req: NextRequest) {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      { error: 'Storage not configured' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const summary = body as BookSummary;
  if (!summary?.bookTitle || !summary?.slides) {
    return NextResponse.json({ error: 'Invalid summary data' }, { status: 400 });
  }

  const id = generateId(8);

  // 병렬 처리: 요약 저장 + sitemap용 ID 목록 + 인기 책 통계
  await Promise.all([
    redis.set(`lumen:share:${id}`, JSON.stringify(summary), { ex: TTL_SECONDS }),
    // sitemap에서 공유 페이지를 동적으로 포함하기 위해 최근 ID 목록 관리 (최대 200개)
    redis.zadd('lumen:shared:ids', { score: Date.now(), member: id })
      .then(() => redis.zremrangebyrank('lumen:shared:ids', 0, -201)),
    // 인기 책 랭킹: 책 제목별 공유 횟수 누적
    redis.zincrby('lumen:popular', 1, summary.bookTitle),
  ]);

  return NextResponse.json({ id });
}
