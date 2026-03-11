// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

// GET /api/share/[id] — 저장된 요약 데이터 반환
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      { error: 'Storage not configured' },
      { status: 503 }
    );
  }

  // ID 유효성 간단 검증 (영문+숫자 8자리)
  if (!/^[A-Za-z0-9]{8}$/.test(id)) {
    return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  }

  const raw = await redis.get(`lumen:share:${id}`);
  if (!raw) {
    return NextResponse.json({ error: 'Not found or expired' }, { status: 404 });
  }

  // Upstash는 자동으로 JSON 파싱할 수도 있으므로 타입 분기 처리
  const summary = typeof raw === 'string' ? JSON.parse(raw) : raw;
  return NextResponse.json({ success: true, data: summary });
}
