import { NextRequest, NextResponse } from 'next/server';
import { validateAdminCredentials, signAdminToken, buildSessionCookie } from '@/lib/admin-auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limiter';

// Cloudflare Pages Edge Runtime 필수
export const runtime = 'edge';

// 로그인 시도: IP당 10분에 5회 제한 (Brute-force 방어)
const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  // Brute-force 방어 Rate Limit
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`login:${ip}`, LOGIN_LIMIT, LOGIN_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `로그인 시도가 너무 많습니다. ${rl.resetInSec}초 후 다시 시도해주세요.` },
      { status: 429, headers: { 'Retry-After': String(rl.resetInSec) } }
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const { username = '', password = '' } = body;

  // 자격증명 검증
  if (!validateAdminCredentials(username, password)) {
    // 실패해도 동일한 지연시간을 반환해 timing attack 방지
    await new Promise((r) => setTimeout(r, 300));
    return NextResponse.json(
      { success: false, error: '아이디 또는 비밀번호가 올바르지 않습니다.' },
      { status: 401 }
    );
  }

  const token = await signAdminToken(username);
  const cookie = buildSessionCookie(token);

  return NextResponse.json(
    { success: true },
    { headers: { 'Set-Cookie': cookie } }
  );
}
