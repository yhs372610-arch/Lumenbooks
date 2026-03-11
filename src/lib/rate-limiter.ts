/**
 * IP 기반 슬라이딩 윈도우 Rate Limiter
 *
 * Edge Runtime 메모리 기반 구현 — 인스턴스별 독립 동작.
 * 대규모 트래픽 환경에서는 Upstash Redis(@upstash/ratelimit)로 교체 권장.
 *
 * 기본 정책: IP당 1시간에 최대 10회 요청
 */

interface RateLimitEntry {
  timestamps: number[]; // 요청 시각 목록 (슬라이딩 윈도우)
}

const store = new Map<string, RateLimitEntry>();

// 오래된 엔트리 정리 — 메모리 누수 방지 (10분마다)
let lastCleanup = Date.now();
function maybeCleanup(windowMs: number) {
  const now = Date.now();
  if (now - lastCleanup < 10 * 60 * 1000) return;
  lastCleanup = now;
  for (const [key, entry] of store.entries()) {
    const fresh = entry.timestamps.filter((t) => now - t < windowMs);
    if (fresh.length === 0) store.delete(key);
    else entry.timestamps = fresh;
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number; // 남은 허용 횟수
  resetInSec: number; // 가장 오래된 요청이 만료되기까지 남은 초
}

/**
 * Rate Limit 체크
 * @param key     식별 키 (주로 IP 주소)
 * @param limit   윈도우 내 최대 허용 횟수 (기본 10)
 * @param windowMs 윈도우 크기 ms (기본 1시간)
 */
export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 60 * 60 * 1000
): RateLimitResult {
  maybeCleanup(windowMs);

  const now = Date.now();
  const entry = store.get(key) ?? { timestamps: [] };

  // 윈도우 밖의 오래된 타임스탬프 제거
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= limit) {
    // 가장 오래된 요청이 만료되기까지 남은 시간
    const oldest = entry.timestamps[0];
    const resetInSec = Math.ceil((oldest + windowMs - now) / 1000);
    store.set(key, entry);
    return { allowed: false, remaining: 0, resetInSec };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  return {
    allowed: true,
    remaining: limit - entry.timestamps.length,
    resetInSec: 0,
  };
}

/**
 * 요청에서 클라이언트 IP 추출
 * Cloudflare → X-Forwarded-For → 기본값 순으로 시도
 */
export function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}
