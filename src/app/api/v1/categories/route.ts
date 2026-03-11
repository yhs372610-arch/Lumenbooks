// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { NextResponse } from "next/server";
import { registryService, setBaseUrl } from "@/app/api/_common/services";
import { CATEGORY_DESCRIPTIONS } from "@/app/api/_common/utils";
import type { ListCategoriesResponse, ErrorResponse } from "@/app/api/_common/types";

export async function GET(request: Request) {
  // Edge Runtime에서 서비스가 사용할 baseUrl 초기화
  setBaseUrl(new URL(request.url).origin);
  try {
    const categoryIndex = await registryService.getCategoryIndex();

    const categories = Object.entries(categoryIndex).map(([name, ids]) => ({
      name,
      count: ids.length,
      description: CATEGORY_DESCRIPTIONS[name] || "",
    }));

    const response: ListCategoriesResponse = {
      success: true,
      categories,
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    const errorResponse: ErrorResponse = {
      success: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error instanceof Error ? error.message : "Unknown error",
      },
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
