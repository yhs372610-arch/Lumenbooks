import { NextRequest, NextResponse } from 'next/server';
import {
  getMaintenanceState,
  setMaintenanceEnabled,
} from '@/lib/maintenance-state';

// 미들웨어에서 인증이 이미 완료된 상태로 호출됨

/** 현재 점검 모드 상태 조회 */
export async function GET() {
  return NextResponse.json({ success: true, data: getMaintenanceState() });
}

/** 점검 모드 토글 */
export async function POST(req: NextRequest) {
  let body: { enabled?: boolean; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const { enabled = false, reason } = body;
  setMaintenanceEnabled(enabled, reason);

  return NextResponse.json({
    success: true,
    data: getMaintenanceState(),
    note: enabled
      ? '인메모리 점검 모드가 활성화되었습니다. 영구 적용을 위해서는 MAINTENANCE_MODE=true 환경변수를 설정하세요.'
      : '인메모리 점검 모드가 해제되었습니다.',
  });
}
