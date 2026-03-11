import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAdminToken, ADMIN_COOKIE } from '@/lib/admin-auth';

// ── 경로 분류 ────────────────────────────────────────────────────────
/** 항상 허용 (로그인 페이지, 점검 안내 페이지, 정적 자산) */
const ALWAYS_PUBLIC = ['/admin/login', '/maintenance'];

/** 어드민 인증 필요 경로 접두사 */
const ADMIN_PREFIX = '/admin';

/** 기존 Basic Auth 보호 경로 (API v1) */
const API_V1_PREFIX = '/api/v1/';
const API_V1_PUBLIC = ['/api/v1/badge'];

/** 점검 모드에서도 허용할 경로 (API 내부, 어드민 API) */
const MAINTENANCE_EXEMPT_PREFIXES = ['/api/admin/', '/admin'];

// ── 유틸 ─────────────────────────────────────────────────────────────
/** 관리자 세션 쿠키 유효성 검사 */
async function isAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const payload = await verifyAdminToken(token);
  return payload !== null;
}

/** Basic Auth 인증 실패 응답 */
function unauthorizedApiResponse(): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please provide valid Basic Auth credentials.',
      },
    },
    {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="API v1"' },
    }
  );
}

// ── 미들웨어 메인 ─────────────────────────────────────────────────────
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ① 항상 허용 경로 (로그인, 점검 페이지)
  if (ALWAYS_PUBLIC.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next();
  }

  // ② API v1 Basic Auth (기존 로직 유지)
  if (pathname.startsWith(API_V1_PREFIX)) {
    if (API_V1_PUBLIC.includes(pathname)) return NextResponse.next();

    const apiUser = process.env.API_BASIC_AUTH_USER;
    const apiPass = process.env.API_BASIC_AUTH_PASSWORD;
    if (!apiUser || !apiPass) return NextResponse.next(); // 미설정 시 패스

    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Basic ')) return unauthorizedApiResponse();

    try {
      const [u, p] = atob(authHeader.slice(6)).split(':');
      if (u === apiUser && p === apiPass) return NextResponse.next();
    } catch {
      /* 잘못된 base64 */
    }
    return unauthorizedApiResponse();
  }

  // ③ 어드민 API 경로 — 세션 쿠키 검증
  if (pathname.startsWith('/api/admin/')) {
    const ok = await isAdminSession(request);
    if (!ok) {
      return NextResponse.json({ success: false, error: '관리자 인증이 필요합니다.' }, { status: 401 });
    }
    return NextResponse.next();
  }

  // ④ /admin/* 페이지 — 세션 없으면 로그인 페이지로 리다이렉트
  if (pathname.startsWith(ADMIN_PREFIX)) {
    const ok = await isAdminSession(request);
    if (!ok) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      const res = NextResponse.redirect(loginUrl);
      // 만료된 쿠키 제거
      res.cookies.delete(ADMIN_COOKIE);
      return res;
    }
    return NextResponse.next();
  }

  // ⑤ 점검 모드 체크 (MAINTENANCE_MODE 환경변수)
  const maintenanceOn = process.env.MAINTENANCE_MODE === 'true';
  if (maintenanceOn) {
    // 점검 모드 면제 경로는 통과
    if (MAINTENANCE_EXEMPT_PREFIXES.some((p) => pathname.startsWith(p))) {
      return NextResponse.next();
    }
    // 관리자는 점검 중에도 정상 접근 허용
    const isAdmin = await isAdminSession(request);
    if (isAdmin) return NextResponse.next();

    // 일반 사용자 → 점검 페이지로 리다이렉트
    return NextResponse.redirect(new URL('/maintenance', request.url));
  }

  return NextResponse.next();
}

// 정적 파일, 이미지, 폰트 등은 미들웨어 대상 제외
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
