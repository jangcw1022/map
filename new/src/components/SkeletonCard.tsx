export default function SkeletonCard() {
  return (
    <div className="flex flex-col gap-sm bg-surface-container-lowest border border-surface-container rounded-lg p-md animate-pulse">
      <div className="h-5 w-2/3 rounded bg-surface-container-high" />
      <div className="h-4 w-full rounded bg-surface-container-high" />
      <div className="h-4 w-1/3 rounded bg-surface-container-high" />
    </div>
  );
}
