"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import RegionSelector from "@/components/RegionSelector";
import RegionSearch from "@/components/RegionSearch";
import CategoryChips, { type CategorySelection } from "@/components/CategoryChips";
import RestaurantList from "@/components/RestaurantList";
import ResultSummary, { type SortOrder } from "@/components/ResultSummary";
import SkeletonCard from "@/components/SkeletonCard";
import EmptyResultsState from "@/components/EmptyResultsState";
import ErrorState from "@/components/ErrorState";
import regionsData from "@/data/regions.json";
import { categoryLabel } from "@/data/categories";
import type { ApiErrorResponse, Restaurant, RestaurantListResponse } from "@/types/restaurant";

type District = { code: string; name: string };
type Region = { code: string; name: string; districts: District[] };
const REGIONS = regionsData as Region[];

const PAGE_SIZE = 20;

type Status = "idle" | "loading" | "success" | "empty" | "error";

function HomeContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [sidoCode, setSidoCode] = useState<string | null>(null);
  const [sigunguCode, setSigunguCode] = useState<string | null>(null);
  const [category, setCategory] = useState<CategorySelection | null>(null);
  const [sort, setSort] = useState<SortOrder>("default");

  const [status, setStatus] = useState<Status>("idle");
  const [items, setItems] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  // Hydrate from the URL once on mount so a shared link reproduces the same screen (PRD F-08).
  useEffect(() => {
    const sido = searchParams.get("sido");
    const sigungu = searchParams.get("sigungu");
    const cat = searchParams.get("category");
    if (sido) setSidoCode(sido);
    if (sigungu) setSigunguCode(sigungu);
    if (cat) setCategory(cat as CategorySelection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the URL in sync with the current selection.
  useEffect(() => {
    const params = new URLSearchParams();
    if (sidoCode) params.set("sido", sidoCode);
    if (sigunguCode) params.set("sigungu", sigunguCode);
    if (category) params.set("category", category);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [sidoCode, sigunguCode, category, pathname, router]);

  const selectedSido = REGIONS.find((r) => r.code === sidoCode) ?? null;
  const selectedSigungu = selectedSido?.districts.find((d) => d.code === sigunguCode) ?? null;
  const regionSelected = Boolean(selectedSido && selectedSigungu);

  const fetchResults = useCallback(
    async (pageToFetch: number, append: boolean) => {
      if (!selectedSido || !selectedSigungu || !category) return;
      if (append) setLoadingMore(true);
      else setStatus("loading");
      setErrorMessage("");

      try {
        const params = new URLSearchParams({
          sido: selectedSido.name,
          sigungu: selectedSigungu.name,
          category,
          page: String(pageToFetch),
          pageSize: String(PAGE_SIZE),
        });
        const res = await fetch(`/api/restaurants?${params.toString()}`);
        const data = (await res.json()) as RestaurantListResponse | ApiErrorResponse;

        if (!res.ok || "error" in data) {
          const message = "error" in data ? data.error.message : "데이터를 불러오지 못했습니다.";
          setErrorMessage(message);
          setStatus("error");
          return;
        }

        const newItems = append ? [...items, ...data.items] : data.items;
        setItems(newItems);
        setTotal(data.total);
        setPage(pageToFetch);
        setStatus(newItems.length === 0 ? "empty" : "success");
      } catch {
        setErrorMessage("데이터를 불러오지 못했습니다.");
        setStatus("error");
      } finally {
        setLoadingMore(false);
      }
    },
    [selectedSido, selectedSigungu, category, items]
  );

  useEffect(() => {
    if (regionSelected && category) {
      fetchResults(1, false);
    } else {
      setStatus("idle");
      setItems([]);
    }
    // Only region/category changes should trigger a fresh (non-appending) fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSigungu?.code, category]);

  const sortedItems = useMemo(() => {
    if (sort === "name") return [...items].sort((a, b) => a.name.localeCompare(b.name, "ko"));
    return items;
  }, [items, sort]);

  const canLoadMore = category !== null && items.length < total;
  const areaLabel = selectedSigungu ? `${selectedSido?.name ?? ""} ${selectedSigungu.name}`.trim() : "";
  const currentCategoryLabel = category === "all" ? "전체" : category ? categoryLabel(category) : "";

  return (
    <>
      {/* TopAppBar */}
      <header className="sticky bg-surface dark:bg-surface-container-highest w-full top-0 z-50 shadow-sm flex justify-between items-center px-margin py-md max-w-full mx-auto">
        <div className="flex items-center gap-sm">
          <span
            className="material-symbols-outlined text-primary-container"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            restaurant
          </span>
          <div className="flex flex-col">
            <span className="font-headline-lg text-headline-lg text-primary dark:text-primary-fixed">
              밥집지도
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              지역과 음식 카테고리로 찾는 우리 동네 식당
            </span>
          </div>
        </div>
        <button className="hover:bg-surface-container-high dark:hover:bg-surface-container-low transition-colors duration-200 p-sm rounded-full active:scale-98">
          <span className="material-symbols-outlined text-on-surface-variant dark:text-on-surface-variant">
            account_circle
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col w-full max-w-7xl mx-auto">
        {/* Sticky Filter Bar */}
        <div className="sticky top-[88px] z-40 bg-surface/90 backdrop-blur-md px-margin py-md border-b border-surface-container shadow-sm">
          <div className="flex flex-col sm:flex-row gap-md max-w-5xl mx-auto w-full">
            <div className="flex-1 min-w-0">
              <RegionSelector
                sidoCode={sidoCode}
                sigunguCode={sigunguCode}
                onChangeSido={(code) => {
                  setSidoCode(code);
                  setSigunguCode(null);
                  setCategory(null);
                }}
                onChangeSigungu={(code) => {
                  setSigunguCode(code);
                  setCategory(null);
                }}
              />
            </div>
            <RegionSearch
              onResolve={(resolvedSidoCode, resolvedSigunguCode) => {
                setSidoCode(resolvedSidoCode);
                setSigunguCode(resolvedSigunguCode);
                setCategory(null);
              }}
            />
          </div>
        </div>

        {/* Category Chips — 시/군/구 미선택 시 disabled */}
        <CategoryChips disabled={!regionSelected} selected={category} onSelect={setCategory} />

        <div aria-live="polite">
          {!regionSelected && (
            <div className="flex-grow flex flex-col items-center justify-center px-margin py-xl text-center min-h-[442px]">
              <div className="w-24 h-24 rounded-full bg-secondary-container/20 flex items-center justify-center mb-lg">
                <span
                  className="material-symbols-outlined text-[64px] text-primary-container"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  location_on
                </span>
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface mb-sm">지역을 선택해 주세요</h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[24rem] w-full">
                시/도와 시/군/구를 선택하면 해당 지역의 식당을 볼 수 있어요
              </p>
            </div>
          )}

          {regionSelected && !category && (
            <div className="flex-grow flex flex-col items-center justify-center px-margin py-xl text-center min-h-[442px]">
              <div className="w-24 h-24 rounded-full bg-secondary-container/20 flex items-center justify-center mb-lg">
                <span
                  className="material-symbols-outlined text-[64px] text-primary-container"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  restaurant_menu
                </span>
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface mb-sm">음식 종류를 골라 주세요</h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[24rem] w-full">
                위 카테고리 중 하나를 선택하면 해당 지역의 식당을 볼 수 있어요
              </p>
            </div>
          )}

          {regionSelected && category && status === "loading" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md px-margin py-md">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {regionSelected && category && status === "error" && (
            <ErrorState message={errorMessage} onRetry={() => fetchResults(1, false)} />
          )}

          {regionSelected && category && status === "empty" && (
            <EmptyResultsState onShowAll={() => setCategory("all")} />
          )}

          {regionSelected && category && status === "success" && (
            <>
              <ResultSummary
                total={total}
                areaLabel={areaLabel}
                categoryLabel={currentCategoryLabel}
                sort={sort}
                onSortChange={setSort}
              />
              <RestaurantList items={sortedItems} />
              {canLoadMore && (
                <div className="flex justify-center pb-xl">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => fetchResults(page + 1, true)}
                    className="px-lg py-sm rounded-lg border border-outline-variant text-on-surface-variant font-label-md hover:border-primary-container transition-colors disabled:opacity-50"
                  >
                    {loadingMore ? "불러오는 중…" : "더보기"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-surface-container dark:bg-surface-container-lowest w-full flex flex-col md:flex-row justify-between items-center px-margin py-xl mt-auto">
        <div className="font-headline-md text-headline-md text-secondary dark:text-secondary-fixed mb-md md:mb-0">
          © 2024 밥집지도 (Babzip Map). All rights reserved.
        </div>
        <nav className="flex gap-lg">
          <a
            className="font-body-sm text-body-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary-fixed transition-colors duration-200"
            href="#"
          >
            About Us
          </a>
          <a
            className="font-body-sm text-body-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary-fixed transition-colors duration-200"
            href="#"
          >
            Terms
          </a>
          <a
            className="font-body-sm text-body-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary-fixed transition-colors duration-200"
            href="#"
          >
            Privacy
          </a>
        </nav>
      </footer>
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
