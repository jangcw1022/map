import { clNmToSlug } from "@/data/categories";
import type { UpstreamItem } from "@/lib/culture-api";
import type { Restaurant } from "@/types/restaurant";

function toId(name: string, address: string): string {
  return `${name}__${address}`
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9가-힣-]/g, "");
}

/** Returns null when the item has no usable name — PRD: 식당명 없으면 해당 항목 제외. */
export function normalizeRestaurant(raw: UpstreamItem): Restaurant | null {
  const name = [raw.rstrNm, raw.rstrBhfNm].filter(Boolean).join(" ").trim();
  if (!name) return null;

  const roadAddress = raw.rstrRoadAddr?.trim() || undefined;
  const address = roadAddress || raw.rstrLnbrAddr?.trim() || "주소 정보 없음";
  const lat = raw.rstrLatPos ? Number(raw.rstrLatPos) : undefined;
  const lng = raw.rstrLotPos ? Number(raw.rstrLotPos) : undefined;

  return {
    id: toId(name, address),
    name,
    category: clNmToSlug(raw.rstrClNm),
    rawCategory: raw.rstrClNm || "기타",
    address,
    roadAddress,
    lat: lat && !Number.isNaN(lat) ? lat : undefined,
    lng: lng && !Number.isNaN(lng) ? lng : undefined,
  };
}

export function normalizeRestaurants(raws: UpstreamItem[]): Restaurant[] {
  const seen = new Set<string>();
  const out: Restaurant[] = [];
  for (const raw of raws) {
    const normalized = normalizeRestaurant(raw);
    if (!normalized || seen.has(normalized.id)) continue;
    seen.add(normalized.id);
    out.push(normalized);
  }
  return out;
}
