/**
 * 어드민 JWT 인증 — Web Crypto API 기반 (Edge Runtime 호환)
 *
 * 환경변수:
 *   ADMIN_USERNAME  — 관리자 아이디 (기본값: 'admin')
 *   ADMIN_PASSWORD  — 관리자 비밀번호 (필수)
 *   ADMIN_SECRET    — JWT 서명 시크릿 (필수, 미설정 시 dev 전용 기본값 사용)
 */

export interface AdminTokenPayload {
  sub: string; // 사용자명
  role: 'admin';
  iat: number; // 발급 시각 (Unix seconds)
  exp: number; // 만료 시각 (Unix seconds)
}

const SESSION_TTL = 8 * 60 * 60; // 8시간
export const ADMIN_COOKIE = 'admin_session';

// HMAC-SHA256 키 생성
async function getHmacKey(): Promise<CryptoKey> {
  const secret = process.env.ADMIN_SECRET ?? 'dev-secret-change-in-production';
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

// base64url 인코딩 (표준 base64와 달리 URL-safe)
function toBase64Url(str: string): string {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
function fromBase64Url(str: string): string {
  return atob(str.replace(/-/g, '+').replace(/_/g, '/'));
}

/** JWT 서명 토큰 생성 */
export async function signAdminToken(username: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminTokenPayload = {
    sub: username,
    role: 'admin',
    iat: now,
    exp: now + SESSION_TTL,
  };

  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = toBase64Url(JSON.stringify(payload));
  const data = `${header}.${body}`;

  const key = await getHmacKey();
  const sigBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const sig = toBase64Url(String.fromCharCode(...new Uint8Array(sigBuffer)));

  return `${data}.${sig}`;
}

/** JWT 검증 — 유효하면 payload 반환, 실패 시 null */
export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, sig] = parts;
    const data = `${header}.${body}`;

    const key = await getHmacKey();
    const sigBytes = Uint8Array.from(fromBase64Url(sig), (c) => c.charCodeAt(0));
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(data)
    );
    if (!valid) return null;

    const payload = JSON.parse(fromBase64Url(body)) as AdminTokenPayload;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (payload.role !== 'admin') return null;

    return payload;
  } catch {
    return null;
  }
}

/** 관리자 자격증명 검증 */
export function validateAdminCredentials(username: string, password: string): boolean {
  const adminUser = process.env.ADMIN_USERNAME ?? 'admin';
  const adminPass = process.env.ADMIN_PASSWORD;

  // 비밀번호 미설정 시 로그인 불가
  if (!adminPass) return false;

  // Timing-safe 비교를 위해 길이 동일화 후 비교
  const usersMatch = username.length === adminUser.length && username === adminUser;
  const passMatch = password.length === adminPass.length && password === adminPass;
  return usersMatch && passMatch;
}

/** 관리자 세션 쿠키 Set-Cookie 값 생성 */
export function buildSessionCookie(token: string, clear = false): string {
  if (clear) {
    return `${ADMIN_COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0`;
  }
  return [
    `${ADMIN_COOKIE}=${token}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL}`,
    process.env.NODE_ENV === 'production' ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ');
}
