export type SortOrder = "default" | "name";

type Props = {
  total: number;
  areaLabel: string;
  categoryLabel: string;
  sort: SortOrder;
  onSortChange: (sort: SortOrder) => void;
};

export default function ResultSummary({ total, areaLabel, categoryLabel, sort, onSortChange }: Props) {
  return (
    <div className="flex items-center justify-between px-margin py-sm border-b border-surface-container">
      <p className="font-body-sm text-body-sm text-on-surface-variant">
        총 {total}곳 · {areaLabel} · {categoryLabel}
      </p>
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOrder)}
        className="font-label-md text-on-surface-variant bg-transparent border border-outline-variant rounded-lg px-sm py-[2px] focus:outline-none focus:ring-2 focus:ring-primary-container"
      >
        <option value="default">기본순</option>
        <option value="name">이름순</option>
      </select>
    </div>
  );
}
