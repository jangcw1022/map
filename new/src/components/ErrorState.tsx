export default function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex-grow flex flex-col items-center justify-center px-margin py-xl text-center min-h-[300px]">
      <p className="font-headline-md text-headline-md text-error mb-sm">조회 중 문제가 발생했어요</p>
      <p className="font-body-md text-body-md text-on-surface-variant max-w-[24rem] w-full mb-md">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-lg py-sm rounded-lg bg-primary-container text-on-primary-container font-label-md hover:opacity-90 transition-opacity"
      >
        다시 시도
      </button>
    </div>
  );
}
