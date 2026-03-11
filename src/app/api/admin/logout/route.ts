import { NextResponse } from 'next/server';
import { buildSessionCookie } from '@/lib/admin-auth';

export async function POST() {
  // 세션 쿠키 만료 처리
  return NextResponse.json(
    { success: true },
    { headers: { 'Set-Cookie': buildSessionCookie('', true) } }
  );
}
