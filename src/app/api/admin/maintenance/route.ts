import { NextRequest, NextResponse } from 'next/server';
import { getMaintenanceStatus, setMaintenanceEnabled } from '@/lib/maintenance-state';

// Cloudflare Pages Edge Runtime 필수
export const runtime = 'edge';

export async function GET() {
  const status = await getMaintenanceStatus();
  return NextResponse.json({ success: true, data: status });
}

export async function POST(req: NextRequest) {
  let body: { enabled?: boolean; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: '잘못된 요청입니다.' }, { status: 400 });
  }

  const { enabled = false, reason } = body;
  await setMaintenanceEnabled(enabled, reason);
  const status = await getMaintenanceStatus();

  return NextResponse.json({
    success: true,
    data: status,
    note: status.upstashConfigured
      ? enabled
        ? 'Upstash KV에 저장되었습니다. 모든 서버 인스턴스에 30초 내 반영됩니다.'
        : 'Upstash KV에서 해제되었습니다.'
      : enabled
      ? '인메모리에만 저장됩니다. 영구 적용은 MAINTENANCE_MODE=true 환경변수를 사용하세요.'
      : '인메모리 점검 모드가 해제되었습니다.',
  });
}
