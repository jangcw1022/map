"use client";

import { useEffect, useRef, useState } from "react";
import regions from "@/data/regions.json";

type District = { code: string; name: string };
type Region = { code: string; name: string; districts: District[] };

const REGIONS = regions as Region[];

type Props = {
  sidoCode: string | null;
  sigunguCode: string | null;
  onChangeSido: (code: string) => void;
  onChangeSigungu: (code: string) => void;
};

export default function RegionSelector({ sidoCode, sigunguCode, onChangeSido, onChangeSigungu }: Props) {
  const [openMenu, setOpenMenu] = useState<"sido" | "sigungu" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedSido = REGIONS.find((r) => r.code === sidoCode) ?? null;
  const selectedSigungu = selectedSido?.districts.find((d) => d.code === sigunguCode) ?? null;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="flex gap-md max-w-3xl mx-auto w-full">
      {/* 시/도 */}
      <div className="relative flex-1">
        <button
          type="button"
          onClick={() => setOpenMenu((prev) => (prev === "sido" ? null : "sido"))}
          aria-expanded={openMenu === "sido"}
          aria-haspopup="listbox"
          className="w-full flex justify-between items-center bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-on-surface-variant font-body-md hover:border-primary-container transition-colors focus:ring-2 focus:ring-primary-container focus:outline-none"
        >
          <span className={selectedSido ? "text-on-surface" : undefined}>
            {selectedSido ? selectedSido.name : "시/도 선택"}
          </span>
          <span className="material-symbols-outlined">arrow_drop_down</span>
        </button>
        {openMenu === "sido" && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 mt-xs max-h-72 overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg z-50"
          >
            {REGIONS.map((region) => (
              <li key={region.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={region.code === sidoCode}
                  onClick={() => {
                    onChangeSido(region.code);
                    setOpenMenu(null);
                  }}
                  className={`w-full text-left px-md py-sm font-body-md hover:bg-surface-container transition-colors ${
                    region.code === sidoCode ? "text-primary font-semibold bg-surface-container" : "text-on-surface"
                  }`}
                >
                  {region.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 시/군/구 — 시/도 미선택 시 disabled */}
      <div className="relative flex-1">
        <button
          type="button"
          disabled={!selectedSido}
          onClick={() => setOpenMenu((prev) => (prev === "sigungu" ? null : "sigungu"))}
          aria-expanded={openMenu === "sigungu"}
          aria-haspopup="listbox"
          className={
            selectedSido
              ? "w-full flex justify-between items-center bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-on-surface-variant font-body-md hover:border-primary-container transition-colors focus:ring-2 focus:ring-primary-container focus:outline-none"
              : "w-full flex justify-between items-center bg-surface-container-high border border-surface-variant rounded-lg px-md py-sm text-outline font-body-md cursor-not-allowed opacity-60"
          }
        >
          <span className={selectedSigungu ? "text-on-surface" : undefined}>
            {selectedSigungu ? selectedSigungu.name : "시/군/구 선택"}
          </span>
          <span className="material-symbols-outlined">arrow_drop_down</span>
        </button>
        {openMenu === "sigungu" && selectedSido && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 mt-xs max-h-72 overflow-y-auto bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg z-50"
          >
            {selectedSido.districts.map((district) => (
              <li key={district.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={district.code === sigunguCode}
                  onClick={() => {
                    onChangeSigungu(district.code);
                    setOpenMenu(null);
                  }}
                  className={`w-full text-left px-md py-sm font-body-md hover:bg-surface-container transition-colors ${
                    district.code === sigunguCode ? "text-primary font-semibold bg-surface-container" : "text-on-surface"
                  }`}
                >
                  {district.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
