// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextResponse } from "next/server";
import { registryService, setBaseUrl } from "@/app/api/_common/services";

export async function GET(request: Request) {
  // Edge Runtime에서 서비스가 사용할 baseUrl 초기화
  setBaseUrl(new URL(request.url).origin);
  try {
    const allComponents = await registryService.getAllComponents();
    const count = allComponents.length;

    // shields.io endpoint format
    // https://shields.io/badges/endpoint-badge
    return NextResponse.json(
      {
        schemaVersion: 1,
        label: "Components",
        message: String(count),
        color: "orange",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        schemaVersion: 1,
        label: "Components",
        message: "error",
        color: "red",
        isError: true,
      },
      { status: 500 }
    );
  }
}
