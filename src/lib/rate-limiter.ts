/**
 * IP 기반 슬라이딩 윈도우 Rate Limiter
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │  UPSTASH_REDIS_REST_URL + TOKEN 설정 시 → Upstash KV 사용      │
 * │  (Cloudflare Workers 포함 모든 환경에서 전역 공유)              │
 * │                                                                  │
 * │  미설정 시 → 인메모리 폴백 (인스턴스 간 독립, 재시작 초기화)   │
 * └─────────────────────────────────────────────────────────────────┘
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// ── 인메모리 폴백 ─────────────────────────────────────────────────────

interface RateLimitEntry {
  timestamps: number[];
}

const memStore = new Map<string, RateLimitEntry>();

let lastCleanup = Date.now();
function maybeCleanup(windowMs: number) {
  const now = Date.now();
  if (now - lastCleanup < 10 * 60 * 1000) return;
  lastCleanup = now;
  for (const [key, entry] of memStore.entries()) {
    const fresh = entry.timestamps.filter((t) => now - t < windowMs);
    if (fresh.length === 0) memStore.delete(key);
    else entry.timestamps = fresh;
  }
}

function checkRateLimitMemory(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  maybeCleanup(windowMs);
  const now = Date.now();
  const entry = memStore.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= limit) {
    const resetInSec = Math.ceil((entry.timestamps[0] + windowMs - now) / 1000);
    memStore.set(key, entry);
    return { allowed: false, remaining: 0, resetInSec };
  }

  entry.timestamps.push(now);
  memStore.set(key, entry);
  return { allowed: true, remaining: limit - entry.timestamps.length, resetInSec: 0 };
}

// ── Upstash 클라이언트 (Lazy 초기화) ─────────────────────────────────

// Upstash Ratelimit 인스턴스 캐시 (limit 값별로 분리)
const upstashLimiters = new Map<string, Ratelimit>();

function getUpstashLimiter(limit: number, windowMs: number): Ratelimit | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const cacheKey = `${limit}:${windowMs}`;
  if (!upstashLimiters.has(cacheKey)) {
    const redis = new Redis({ url, token });
    const windowSec = Math.round(windowMs / 1000);
    upstashLimiters.set(
      cacheKey,
      new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
        prefix: 'lumen:rl',
      })
    );
  }
  return upstashLimiters.get(cacheKey)!;
}

// ── 공개 인터페이스 ───────────────────────────────────────────────────

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSec: number;
}

/**
 * Rate Limit 체크 (Upstash 우선 → 인메모리 폴백)
 * @param key      식별 키 (주로 IP 주소)
 * @param limit    윈도우 내 최대 허용 횟수 (기본 10)
 * @param windowMs 윈도우 크기 ms (기본 1시간)
 */
export async function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 60 * 60 * 1000
): Promise<RateLimitResult> {
  const limiter = getUpstashLimiter(limit, windowMs);
  if (limiter) {
    try {
      const r = await limiter.limit(key);
      return {
        allowed: r.success,
        remaining: r.remaining,
        resetInSec: Math.max(0, Math.ceil((r.reset - Date.now()) / 1000)),
      };
    } catch {
      // Upstash 오류 시 인메모리 폴백
    }
  }
  return checkRateLimitMemory(key, limit, windowMs);
}

/**
 * 요청에서 클라이언트 IP 추출
 * Cloudflare → X-Real-IP → X-Forwarded-For → 기본값 순
 */
export function getClientIp(req: Request): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-real-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}
