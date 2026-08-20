export default function EmptyResultsState({ onShowAll }: { onShowAll: () => void }) {
  return (
    <div className="flex-grow flex flex-col items-center justify-center px-margin py-xl text-center min-h-[300px]">
      <p className="font-headline-md text-headline-md text-on-surface mb-sm">조건에 맞는 식당이 없습니다</p>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-[24rem] w-full mb-md">
        이 지역엔 아직 데이터가 없을 수 있어요. 카테고리를 전체로 보면 결과가 나올 수도 있어요.
      </p>
      <button
        type="button"
        onClick={onShowAll}
        className="px-lg py-sm rounded-lg bg-primary-container text-on-primary-container font-label-md hover:opacity-90 transition-opacity"
      >
        전체 카테고리로 보기
      </button>
    </div>
  );
}
