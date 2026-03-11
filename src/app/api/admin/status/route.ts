import { NextResponse } from 'next/server';
import { getMaintenanceStatus } from '@/lib/maintenance-state';

// Cloudflare Pages Edge Runtime 필수
export const runtime = 'edge';

export async function GET() {
  const maintenance = await getMaintenanceStatus();

  return NextResponse.json({
    success: true,
    data: {
      apiKeys: {
        gemini: !!process.env.GEMINI_API_KEY,
        openai: !!process.env.OPENAI_API_KEY,
        upstash: maintenance.upstashConfigured,
      },
      auth: {
        adminConfigured: !!process.env.ADMIN_PASSWORD,
        secretConfigured: !!process.env.ADMIN_SECRET,
        apiV1Configured: !!(process.env.API_BASIC_AUTH_USER && process.env.API_BASIC_AUTH_PASSWORD),
      },
      maintenance,
      runtime: {
        nodeEnv: process.env.NODE_ENV,
        timestamp: new Date().toISOString(),
      },
    },
  });
}
