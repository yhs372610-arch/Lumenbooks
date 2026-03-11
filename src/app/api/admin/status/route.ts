import { NextResponse } from 'next/server';
import { getMaintenanceState } from '@/lib/maintenance-state';

/** 어드민 대시보드용 시스템 상태 API */
export async function GET() {
  const maintenance = getMaintenanceState();

  return NextResponse.json({
    success: true,
    data: {
      // API 키 설정 여부
      apiKeys: {
        gemini: !!process.env.GEMINI_API_KEY,
        openai: !!process.env.OPENAI_API_KEY,
        upstash: !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
      },
      // 인증 설정 여부
      auth: {
        adminConfigured: !!process.env.ADMIN_PASSWORD,
        secretConfigured: !!process.env.ADMIN_SECRET,
        apiV1Configured: !!(process.env.API_BASIC_AUTH_USER && process.env.API_BASIC_AUTH_PASSWORD),
      },
      // 점검 모드 상태
      maintenance: {
        envVar: maintenance.envVarEnabled,
        inMemory: maintenance.enabled,
        active: maintenance.envVarEnabled || maintenance.enabled,
        enabledAt: maintenance.enabledAt,
        reason: maintenance.reason,
      },
      // 서버 정보
      runtime: {
        nodeEnv: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
    },
  });
}
