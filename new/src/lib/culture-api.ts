import { CATEGORIES, CATEGORY_MAP, type CategorySlug } from "@/data/categories";
import mockData from "@/data/mock.json";
import type { ApiErrorCode } from "@/types/restaurant";

const TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // PRD §7.2 — 24h, keyed by region
const ROWS_PER_CATEGORY = 100; // per-category cap when building a region's full dataset

const USE_MOCK = process.env.USE_MOCK === "true";

export class UpstreamApiError extends Error {
  code: ApiErrorCode;
  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

export type UpstreamItem = {
  rstrNm: string;
  rstrBhfNm: string | null;
  rstrAsstnNm: string | null;
  rstrClNm: string;
  rstrRoadAddr: string | null;
  rstrLnbrAddr: string | null;
  rstrLatPos: string | null;
  rstrLotPos: string | null;
};

type UpstreamBody = {
  response: {
    header: { resultCode: string; resultMsg: string };
    body: {
      items: { item: UpstreamItem | UpstreamItem[] } | null;
      totalCount: string;
    };
  };
};

function itemsToArray(body: UpstreamBody["response"]["body"]): UpstreamItem[] {
  if (!body.items || !body.items.item) return [];
  return Array.isArray(body.items.item) ? body.items.item : [body.items.item];
}

async function fetchWithTimeout(url: string, attempt = 0): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (attempt === 0 && err instanceof Error && err.name === "AbortError") {
      return fetchWithTimeout(url, 1);
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new UpstreamApiError("UPSTREAM_TIMEOUT", "데이터를 불러오지 못했습니다.");
    }
    throw new UpstreamApiError("UPSTREAM_ERROR", "데이터를 불러오지 못했습니다.");
  } finally {
    clearTimeout(timer);
  }
}

async function callUpstream(areaNm: string, clNm: string, numOfRows: number): Promise<UpstreamItem[]> {
  const apiKey = process.env.KCISA_API_KEY;
  const baseUrl = process.env.KCISA_API_URL;
  if (!apiKey || !baseUrl) {
    throw new UpstreamApiError("UPSTREAM_ERROR", "서버에 API 키가 설정되어 있지 않습니다.");
  }

  const url = new URL(baseUrl);
  url.searchParams.set("serviceKey", apiKey);
  url.searchParams.set("numOfRows", String(numOfRows));
  url.searchParams.set("pageNo", "1");
  url.searchParams.set("areaNm", areaNm);
  url.searchParams.set("clNm", clNm);

  const res = await fetchWithTimeout(url.toString());

  if (res.status === 429) {
    throw new UpstreamApiError("QUOTA_EXCEEDED", "일시적으로 조회가 어렵습니다.");
  }
  if (!res.ok) {
    throw new UpstreamApiError("UPSTREAM_ERROR", "데이터를 불러오지 못했습니다.");
  }

  const data = (await res.json()) as UpstreamBody;
  if (data.response.header.resultCode !== "0000") {
    throw new UpstreamApiError("UPSTREAM_ERROR", data.response.header.resultMsg || "데이터를 불러오지 못했습니다.");
  }

  return itemsToArray(data.response.body);
}

// In-memory cache of each region's FULL restaurant dataset (every category
// merged together), keyed by "시도명:시군구명". The upstream API requires a
// mandatory `clNm` per call, so there's no single "give me everything" request —
// instead we fan out one call per category *once per region*, cache the merged
// result for 24h, and serve every subsequent category switch within that same
// region from this cache with zero further external calls.
const regionCache = new Map<string, { items: UpstreamItem[]; expiresAt: number }>();

export async function getRegionRestaurants(cacheKey: string, areaNm: string): Promise<UpstreamItem[]> {
  if (USE_MOCK) {
    // Same sample set for every region, on purpose — this is just for exercising
    // the UI end-to-end locally, not for simulating the real dataset's coverage.
    return (mockData as { items: UpstreamItem[] }).items;
  }

  const cached = regionCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.items;
  }

  const results = await Promise.allSettled(
    CATEGORIES.map(({ label }) => callUpstream(areaNm, label, ROWS_PER_CATEGORY))
  );

  const items: UpstreamItem[] = [];
  let anySucceeded = false;
  for (const result of results) {
    if (result.status === "fulfilled") {
      anySucceeded = true;
      items.push(...result.value);
    }
  }
  if (!anySucceeded) {
    const firstFailure = results.find((r) => r.status === "rejected") as PromiseRejectedResult | undefined;
    throw firstFailure?.reason ?? new UpstreamApiError("UPSTREAM_ERROR", "데이터를 불러오지 못했습니다.");
  }

  regionCache.set(cacheKey, { items, expiresAt: Date.now() + CACHE_TTL_MS });
  return items;
}

export function filterByCategory(items: UpstreamItem[], category: CategorySlug): UpstreamItem[] {
  const label = CATEGORY_MAP[category];
  return items.filter((item) => item.rstrClNm === label);
}
