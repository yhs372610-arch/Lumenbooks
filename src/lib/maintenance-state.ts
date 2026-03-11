/**
 * 점검 모드 상태 관리
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │  우선순위 (높음 → 낮음)                                         │
 * │  1. MAINTENANCE_MODE=true 환경변수 (항상 체크)                  │
 * │  2. Upstash KV (UPSTASH_REDIS_REST_URL 설정 시, 런타임 토글)   │
 * │  3. 인메모리 폴백 (단일 Node.js 프로세스에서만 유효)            │
 * └─────────────────────────────────────────────────────────────────┘
 */

import { Redis } from '@upstash/redis';

const KV_KEY_ENABLED = 'lumen:maintenance:enabled';
const KV_KEY_REASON = 'lumen:maintenance:reason';
const KV_KEY_AT = 'lumen:maintenance:enabledAt';

// 인메모리 폴백 (Node.js 단일 프로세스용)
const memState = {
  enabled: false,
  enabledAt: null as string | null,
  reason: '서비스 점검 중입니다.',
};

// Upstash Redis 클라이언트 (Lazy 초기화)
function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

// ── 읽기 ─────────────────────────────────────────────────────────────

export interface MaintenanceStatus {
  active: boolean;        // 실제 활성 여부 (env var OR KV OR 인메모리)
  envVar: boolean;        // 환경변수로 활성화됨
  kvEnabled: boolean;     // Upstash KV로 활성화됨
  inMemory: boolean;      // 인메모리로 활성화됨
  upstashConfigured: boolean;
  enabledAt: string | null;
  reason: string;
}

/** 현재 점검 모드 여부 (비동기, Upstash 우선) */
export async function getMaintenanceStatus(): Promise<MaintenanceStatus> {
  const envVar = process.env.MAINTENANCE_MODE === 'true';
  const upstashConfigured = !!(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );

  let kvEnabled = false;
  let enabledAt: string | null = memState.enabledAt;
  let reason = memState.reason;

  const redis = getRedis();
  if (redis) {
    try {
      const [val, kvReason, kvAt] = await Promise.all([
        redis.get<string>(KV_KEY_ENABLED),
        redis.get<string>(KV_KEY_REASON),
        redis.get<string>(KV_KEY_AT),
      ]);
      kvEnabled = val === '1';
      if (kvReason) reason = kvReason;
      if (kvAt) enabledAt = kvAt;
    } catch {
      // Upstash 오류 시 인메모리 폴백
    }
  }

  return {
    active: envVar || kvEnabled || memState.enabled,
    envVar,
    kvEnabled,
    inMemory: memState.enabled,
    upstashConfigured,
    enabledAt,
    reason,
  };
}

/** 점검 모드 활성화 여부만 빠르게 확인 (미들웨어용) */
export async function isMaintenanceEnabled(): Promise<boolean> {
  if (process.env.MAINTENANCE_MODE === 'true') return true;

  const redis = getRedis();
  if (redis) {
    try {
      const val = await redis.get<string>(KV_KEY_ENABLED);
      return val === '1';
    } catch {
      // Upstash 오류 시 인메모리 폴백
    }
  }

  return memState.enabled;
}

// ── 쓰기 ─────────────────────────────────────────────────────────────

/** 점검 모드 토글 (Upstash KV 우선 → 인메모리 폴백) */
export async function setMaintenanceEnabled(enabled: boolean, reason?: string): Promise<void> {
  const now = enabled ? new Date().toISOString() : null;

  const redis = getRedis();
  if (redis) {
    await Promise.all([
      redis.set(KV_KEY_ENABLED, enabled ? '1' : '0'),
      reason ? redis.set(KV_KEY_REASON, reason) : Promise.resolve(),
      redis.set(KV_KEY_AT, now ?? ''),
    ]);
  }

  // 인메모리도 항상 업데이트 (폴백 + 즉시 반영)
  memState.enabled = enabled;
  memState.enabledAt = now;
  if (reason) memState.reason = reason;
}
