/**
 * 점검 모드 상태 관리
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │  우선순위: 환경변수(MAINTENANCE_MODE=true) > 인메모리 토글       │
 * │                                                                  │
 * │  환경변수: 배포 설정에서 변경 → 재시작 필요, 영구 유지          │
 * │  인메모리: 어드민 API로 런타임 토글 → 서버 재시작 시 초기화     │
 * │            (로컬 개발 및 단일 Node.js 프로세스 환경에서 유효)   │
 * └─────────────────────────────────────────────────────────────────┘
 */

interface MaintenanceState {
  enabled: boolean;
  enabledAt: string | null; // ISO string
  reason: string;
}

// 인메모리 상태 (Node.js 프로세스 내 공유, Edge 환경에서는 env var 우선)
const state: MaintenanceState = {
  enabled: false,
  enabledAt: null,
  reason: '서비스 점검 중입니다.',
};

/** 현재 점검 모드 여부 (env var 우선) */
export function isMaintenanceEnabled(): boolean {
  if (process.env.MAINTENANCE_MODE === 'true') return true;
  return state.enabled;
}

/** 인메모리 점검 모드 상태 조회 */
export function getMaintenanceState(): Readonly<MaintenanceState & { envVarEnabled: boolean }> {
  return {
    ...state,
    envVarEnabled: process.env.MAINTENANCE_MODE === 'true',
  };
}

/** 인메모리 점검 모드 토글 (로컬/단일 프로세스 환경) */
export function setMaintenanceEnabled(enabled: boolean, reason?: string): void {
  state.enabled = enabled;
  state.enabledAt = enabled ? new Date().toISOString() : null;
  if (reason) state.reason = reason;
}

/** 점검 중 표시할 메시지 */
export function getMaintenanceReason(): string {
  return state.reason || '서비스 점검 중입니다.';
}
