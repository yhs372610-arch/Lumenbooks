// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextResponse } from "next/server";
import { registryService, setBaseUrl } from "@/app/api/_common/services";

export async function GET(request: Request) {
  // Edge Runtime에서 서비스가 사용할 baseUrl 초기화
  setBaseUrl(new URL(request.url).origin);
  try {
    const componentCount = await registryService.getTotalCount();

    return NextResponse.json({
      status: "ok",
      version: "1.0.0",
      initialized: true,
      component_count: componentCount,
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        version: "1.0.0",
        initialized: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
