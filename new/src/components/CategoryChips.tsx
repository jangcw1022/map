"use client";

import { CATEGORIES, type CategorySlug } from "@/data/categories";

export type CategorySelection = CategorySlug | "all";

type Props = {
  disabled: boolean;
  selected: CategorySelection | null;
  onSelect: (slug: CategorySelection) => void;
};

const CHIPS: { slug: CategorySelection; label: string }[] = [{ slug: "all", label: "전체" }, ...CATEGORIES];

export default function CategoryChips({ disabled, selected, onSelect }: Props) {
  return (
    <div className="px-margin py-sm border-b border-surface-container overflow-x-auto no-scrollbar">
      <div className="flex gap-sm min-w-max pb-sm">
        {CHIPS.map(({ slug, label }) => {
          const isSelected = !disabled && selected === slug;
          return (
            <button
              key={slug}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onSelect(slug)}
              className={
                disabled
                  ? "px-lg py-xs rounded-full bg-surface-container text-outline font-label-md cursor-not-allowed opacity-50"
                  : isSelected
                    ? "px-lg py-xs rounded-full bg-primary-container text-on-primary-container font-label-md transition-colors"
                    : "px-lg py-xs rounded-full bg-surface-container text-on-surface-variant font-label-md hover:bg-surface-container-high transition-colors"
              }
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
