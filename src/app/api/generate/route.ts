// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateBookSummary, generateWithOpenAI, fetchBookCover } from '@/lib/gemini';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';
import { setBaseUrl } from '../_common/services';
import type { GenerateResponse } from '@/types/slides';

// IP당 1시간에 최대 10회 허용
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const requestSchema = z.object({
  bookTitle: z
    .string()
    .min(1, '책 제목을 입력해주세요.')
    .max(200, '책 제목이 너무 깁니다. (최대 200자)')
    // 프롬프트 인젝션 시도에 자주 쓰이는 패턴 차단
    .refine(
      (s) => !/[<>{}|\\^`]/.test(s),
      '유효하지 않은 문자가 포함되어 있습니다.'
    ),
  // 저자 정보 (선택사항) — 동명이책 구분에 사용
  author: z
    .string()
    .max(100)
    .refine((s) => !/[<>{}|\\^`]/.test(s), '유효하지 않은 문자가 포함되어 있습니다.')
    .optional(),
  language: z.enum(['ko', 'en']).default('ko'),
  theme: z.enum(['cosmic', 'midnight', 'ocean', 'ember', 'sage']).default('cosmic'),
});

export async function POST(req: NextRequest) {
  // ── Rate Limit 체크 ────────────────────────────────────────────────
  const ip = getClientIp(req);
  const rl = await checkRateLimit(ip, RATE_LIMIT, RATE_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json<GenerateResponse>(
      { success: false, error: `요청 한도를 초과했습니다. ${rl.resetInSec}초 후 다시 시도해주세요.` },
      {
        status: 429,
        headers: {
          'Retry-After': String(rl.resetInSec),
          'X-RateLimit-Limit': String(RATE_LIMIT),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  // Edge Runtime에서 서비스가 사용할 baseUrl 초기화
  setBaseUrl(new URL(req.url).origin);
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json<GenerateResponse>(
      { success: false, error: '잘못된 요청입니다.' },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<GenerateResponse>(
      { success: false, error: '책 제목을 올바르게 입력해주세요.' },
      { status: 400 }
    );
  }

  const { bookTitle, author, language, theme } = parsed.data;

  try {
    // 저자 정보가 있으면 AI에 전달하여 동명이책 혼동 방지
    const summary = await generateBookSummary(bookTitle, language, author);
    // 책 표지 이미지를 병렬로 검색 (실패해도 요약 결과에 영향 없음)
    const coverImageUrl = await fetchBookCover(summary.bookTitle, summary.author);
    const data = { ...summary, ...(coverImageUrl ? { coverImageUrl } : {}), theme, language };
    return NextResponse.json<GenerateResponse>({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    // Handle Gemini 429 rate limit
    if (message.includes('429') || message.toLowerCase().includes('quota')) {
      if (process.env.OPENAI_API_KEY) {
        try {
          const summary = await generateWithOpenAI(bookTitle, language, author);
          const coverImageUrl = await fetchBookCover(summary.bookTitle, summary.author);
          const data = { ...summary, ...(coverImageUrl ? { coverImageUrl } : {}), theme, language };
          return NextResponse.json<GenerateResponse>({ success: true, data });
        } catch (openaiError) {
          const openaiMsg = openaiError instanceof Error ? openaiError.message : String(openaiError);
          return NextResponse.json<GenerateResponse>(
            { success: false, error: `OpenAI 폴백 실패: ${openaiMsg}` },
            { status: 502 }
          );
        }
      }
      return NextResponse.json<GenerateResponse>(
        { success: false, error: '잠시 후 다시 시도해주세요. (API 한도 초과)' },
        { status: 429 }
      );
    }

    if (message.includes('GEMINI_API_KEY is not configured')) {
      return NextResponse.json<GenerateResponse>(
        { success: false, error: 'API 키가 설정되지 않았습니다. .env.local에 GEMINI_API_KEY를 추가해주세요.' },
        { status: 503 }
      );
    }

    // Try OpenAI fallback for other Gemini errors if key is available
    if (process.env.OPENAI_API_KEY) {
      try {
        const summary = await generateWithOpenAI(bookTitle, language, author);
        const coverImageUrl = await fetchBookCover(summary.bookTitle, summary.author);
        const data = { ...summary, ...(coverImageUrl ? { coverImageUrl } : {}), theme, language };
        return NextResponse.json<GenerateResponse>({ success: true, data });
      } catch {
        // 제네릭 에러로 넘어감
      }
    }

    return NextResponse.json<GenerateResponse>(
      { success: false, error: `요약 생성에 실패했습니다: ${message}` },
      { status: 500 }
    );
  }
}
