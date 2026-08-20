import { NextRequest, NextResponse } from "next/server";
import { CATEGORY_MAP, type CategorySlug } from "@/data/categories";
import { filterByCategory, getRegionRestaurants, UpstreamApiError } from "@/lib/culture-api";
import { normalizeRestaurants } from "@/lib/normalize";
import type { ApiErrorCode, RestaurantListResponse } from "@/types/restaurant";

const STATUS_BY_CODE: Record<ApiErrorCode, number> = {
  INVALID_PARAM: 400,
  UPSTREAM_ERROR: 502,
  UPSTREAM_TIMEOUT: 504,
  QUOTA_EXCEEDED: 429,
};

function errorResponse(code: ApiErrorCode, message: string) {
  return NextResponse.json({ error: { code, message } }, { status: STATUS_BY_CODE[code] });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sido = searchParams.get("sido")?.trim();
  const sigungu = searchParams.get("sigungu")?.trim();
  const categoryParam = searchParams.get("category") ?? "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize")) || 20));

  if (!sido || !sigungu) {
    return errorResponse("INVALID_PARAM", "시/도와 시/군/구를 입력해 주세요.");
  }
  if (categoryParam !== "all" && !(categoryParam in CATEGORY_MAP)) {
    return errorResponse("INVALID_PARAM", "유효하지 않은 카테고리입니다.");
  }

  // Cache key + upstream search term both scoped to the full region name,
  // since some 시/군/구 names (중구, 서구, 남구 …) repeat across different 시/도.
  const cacheKey = `${sido}:${sigungu}`;
  const areaNm = `${sido} ${sigungu}`;

  try {
    const regionItems = await getRegionRestaurants(cacheKey, areaNm);
    const filtered =
      categoryParam === "all" ? regionItems : filterByCategory(regionItems, categoryParam as CategorySlug);

    const start = (page - 1) * pageSize;
    const pageItems = filtered.slice(start, start + pageSize);

    const body: RestaurantListResponse = {
      items: normalizeRestaurants(pageItems),
      total: filtered.length,
      page,
      pageSize,
    };
    return NextResponse.json(body);
  } catch (err) {
    if (err instanceof UpstreamApiError) {
      return errorResponse(err.code, err.message);
    }
    return errorResponse("UPSTREAM_ERROR", "데이터를 불러오지 못했습니다.");
  }
}
