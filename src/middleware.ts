import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAdminToken, ADMIN_COOKIE } from '@/lib/admin-auth';

// ── 경로 분류 ────────────────────────────────────────────────────────
const ALWAYS_PUBLIC = ['/admin/login', '/maintenance', '/api/admin/login', '/api/admin/logout'];
const ADMIN_PREFIX = '/admin';
const API_V1_PREFIX = '/api/v1/';
const API_V1_PUBLIC = ['/api/v1/badge'];
const MAINTENANCE_EXEMPT_PREFIXES = ['/api/admin/', '/admin'];

// ── Upstash KV 점검 모드 캐시 (인스턴스별 30초 캐시) ─────────────────
let maintenanceCache: { value: boolean; cachedAt: number } | null = null;
const CACHE_TTL = 30_000; // 30초

/**
 * 점검 모드 여부 확인
 * 1순위: MAINTENANCE_MODE 환경변수 (즉시, 외부 호출 없음)
 * 2순위: Upstash KV (30초 캐시, 런타임 토글 반영)
 * 폴백:  비점검 모드
 */
async function checkMaintenanceMode(): Promise<boolean> {
  // 환경변수 확인 (캐시 없이 즉시)
  if (process.env.MAINTENANCE_MODE === 'true') return true;

  // Upstash 미설정 시 바로 반환
  const kvUrl = process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!kvUrl || !kvToken) return false;

  // 캐시 유효 시 캐시 반환 (Upstash 호출 생략)
  const now = Date.now();
  if (maintenanceCache && now - maintenanceCache.cachedAt < CACHE_TTL) {
    return maintenanceCache.value;
  }

  // Upstash REST API 직접 호출 (SDK 없이 fetch만 사용 — Edge 최적)
  try {
    const res = await fetch(`${kvUrl}/get/lumen:maintenance:enabled`, {
      headers: { Authorization: `Bearer ${kvToken}` },
      signal: AbortSignal.timeout(1500), // 1.5초 타임아웃
    });
    if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
    const data = (await res.json()) as { result: string | null };
    const value = data.result === '1';
    maintenanceCache = { value, cachedAt: now };
    return value;
  } catch {
    // Upstash 오류 → 비점검 모드로 폴백 (서비스 중단 방지)
    return false;
  }
}

// ── 유틸 ─────────────────────────────────────────────────────────────
async function isAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return (await verifyAdminToken(token)) !== null;
}

function unauthorizedApiResponse(): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please provide valid Basic Auth credentials.',
      },
    },
    { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="API v1"' } }
  );
}

// ── 미들웨어 메인 ─────────────────────────────────────────────────────
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ① 항상 허용 (로그인, 점검 안내 페이지)
  if (ALWAYS_PUBLIC.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next();
  }

  // ② API v1 Basic Auth (기존 로직)
  if (pathname.startsWith(API_V1_PREFIX)) {
    if (API_V1_PUBLIC.includes(pathname)) return NextResponse.next();

    const apiUser = process.env.API_BASIC_AUTH_USER;
    const apiPass = process.env.API_BASIC_AUTH_PASSWORD;
    if (!apiUser || !apiPass) return NextResponse.next();

    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Basic ')) return unauthorizedApiResponse();

    try {
      const [u, p] = atob(authHeader.slice(6)).split(':');
      if (u === apiUser && p === apiPass) return NextResponse.next();
    } catch { /* 잘못된 base64 */ }
    return unauthorizedApiResponse();
  }

  // ③ 어드민 API — 세션 쿠키 검증
  if (pathname.startsWith('/api/admin/')) {
    const ok = await isAdminSession(request);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: '관리자 인증이 필요합니다.' },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // ④ /admin/* 페이지 — 세션 없으면 로그인으로 리다이렉트
  if (pathname.startsWith(ADMIN_PREFIX)) {
    const ok = await isAdminSession(request);
    if (!ok) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      const res = NextResponse.redirect(loginUrl);
      res.cookies.delete(ADMIN_COOKIE);
      return res;
    }
    return NextResponse.next();
  }

  // ⑤ 점검 모드 체크 (env var + Upstash KV)
  const inMaintenance = await checkMaintenanceMode();
  if (inMaintenance) {
    // 점검 면제 경로 통과
    if (MAINTENANCE_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p))) {
      return NextResponse.next();
    }
    // 관리자 세션 보유 시 정상 접근
    if (await isAdminSession(request)) return NextResponse.next();
    // 일반 사용자 → 점검 페이지
    return NextResponse.redirect(new URL('/maintenance', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
