// Values match the external API's required `clNm` enum exactly
// (한국문화정보원_전국 시티투어 코스와 함께하는 맛집 정보 / API_CNV_063) —
// there is no "전체" value upstream, so an "all" selection is handled by
// querying every category in parallel and merging (see src/lib/culture-api.ts).
export type CategorySlug =
  | "korean"
  | "snack"
  | "chicken"
  | "asian"
  | "western"
  | "fastfood"
  | "buffet"
  | "fusion";

export const CATEGORY_MAP: Record<CategorySlug, string> = {
  korean: "한식",
  snack: "분식",
  chicken: "치킨",
  asian: "동양식",
  western: "서양식",
  fastfood: "패스트푸드",
  buffet: "뷔페",
  fusion: "퓨전",
};

export const CATEGORIES: { slug: CategorySlug; label: string }[] = (
  Object.entries(CATEGORY_MAP) as [CategorySlug, string][]
).map(([slug, label]) => ({ slug, label }));

export function categoryLabel(slug: CategorySlug): string {
  return CATEGORY_MAP[slug];
}

export function clNmToSlug(clNm: string): CategorySlug | null {
  const entry = (Object.entries(CATEGORY_MAP) as [CategorySlug, string][]).find(
    ([, label]) => label === clNm
  );
  return entry ? entry[0] : null;
}
