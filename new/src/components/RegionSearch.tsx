"use client";

import { useState } from "react";
import regions from "@/data/regions.json";
import { NEIGHBORHOODS } from "@/data/neighborhoods";

type District = { code: string; name: string };
type Region = { code: string; name: string; districts: District[] };

const REGIONS = regions as Region[];

export type RegionSearchResult = {
  sidoCode: string;
  /** 동네 검색으로는 시/도까지만 특정되는 경우 null일 수 있음 */
  sigunguCode: string | null;
};

/**
 * 검색어를 상위 행정구역으로 변환한다.
 * 1) regions.json 시/군/구 이름 정확/부분 일치
 * 2) regions.json 시/도 이름 정확/부분 일치 (시/군/구는 미확정)
 * 3) neighborhoods.ts 동네/랜드마크 매핑 테이블 정확/부분 일치
 * 매치되는 것이 없으면 null을 반환한다 (예외를 던지지 않음).
 */
export function resolveRegionQuery(rawQuery: string): RegionSearchResult | null {
  const query = rawQuery.trim();
  if (!query) return null;

  // 1) 시/군/구 이름과 정확히 일치
  for (const region of REGIONS) {
    const exactDistrict = region.districts.find((d) => d.name === query);
    if (exactDistrict) return { sidoCode: region.code, sigunguCode: exactDistrict.code };
  }

  // 2) 시/군/구 이름과 부분 일치 (양방향)
  for (const region of REGIONS) {
    const partialDistrict = region.districts.find(
      (d) => d.name.includes(query) || query.includes(d.name)
    );
    if (partialDistrict) return { sidoCode: region.code, sigunguCode: partialDistrict.code };
  }

  // 3) 시/도 이름과 정확히 일치 (시/군/구 미지정)
  const exactSido = REGIONS.find((r) => r.name === query);
  if (exactSido) return { sidoCode: exactSido.code, sigunguCode: null };

  // 4) 시/도 이름과 부분 일치
  const partialSido = REGIONS.find((r) => r.name.includes(query) || query.includes(r.name));
  if (partialSido) return { sidoCode: partialSido.code, sigunguCode: null };

  // 5) 동네/랜드마크 매핑 테이블 - 정확히 일치
  const exactNeighborhood = NEIGHBORHOODS[query];
  if (exactNeighborhood) {
    return { sidoCode: exactNeighborhood.sidoCode, sigunguCode: exactNeighborhood.sigunguCode };
  }

  // 6) 동네/랜드마크 매핑 테이블 - 부분 일치 (양방향)
  const neighborhoodKey = Object.keys(NEIGHBORHOODS).find(
    (key) => key.includes(query) || query.includes(key)
  );
  if (neighborhoodKey) {
    const match = NEIGHBORHOODS[neighborhoodKey];
    return { sidoCode: match.sidoCode, sigunguCode: match.sigunguCode };
  }

  return null;
}

type Props = {
  /** 검색으로 지역이 확정되면 호출된다. sigunguCode는 시/도만 특정된 경우 null일 수 있다. */
  onResolve: (sidoCode: string, sigunguCode: string | null) => void;
};

export default function RegionSearch({ onResolve }: Props) {
  const [query, setQuery] = useState("");
  const [notFound, setNotFound] = useState(false);

  function handleSearch() {
    const result = resolveRegionQuery(query);
    if (!result) {
      setNotFound(true);
      return;
    }
    setNotFound(false);
    onResolve(result.sidoCode, result.sigunguCode);
  }

  return (
    <div className="flex-1">
      <div className="flex gap-sm">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (notFound) setNotFound(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSearch();
            }
          }}
          placeholder="동네·역·랜드마크로 검색 (예: 잠실, 홍대, 해운대)"
          aria-label="지역 검색"
          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-on-surface font-body-md placeholder:text-on-surface-variant hover:border-primary-container transition-colors focus:ring-2 focus:ring-primary-container focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSearch}
          aria-label="지역 검색 실행"
          className="flex items-center justify-center bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-on-surface-variant hover:border-primary-container transition-colors focus:ring-2 focus:ring-primary-container focus:outline-none"
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      </div>
      {notFound && (
        <p role="alert" className="mt-xs px-xs font-body-sm text-body-sm text-error">
          일치하는 지역을 찾지 못했어요. 다른 이름으로 검색해 보세요.
        </p>
      )}
    </div>
  );
}
