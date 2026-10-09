"use client";

import Button from "@/components/common/Button";
import { ApiError } from "@/src/lib/api";

interface SharedResultErrorViewProps {
  error: Error;
  onHome: () => void;
  onRetry: () => void;
}

/** Shows a distinct state for missing, expired, and temporarily unavailable share links. */
export default function SharedResultErrorView({
  error,
  onHome,
  onRetry,
}: SharedResultErrorViewProps) {
  const isExpired = error instanceof ApiError && error.status === 410;
  const isMissing = error instanceof ApiError && error.status === 404;
  const message = isExpired
    ? "공유 링크가 만료되었어요."
    : isMissing
      ? "공유 결과를 찾을 수 없어요."
      : "공유 결과를 불러올 수 없어요.";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gray-800 px-4 py-10 text-white">
      <section
        aria-live="polite"
        className="flex flex-col items-center gap-5 text-center"
        role="status"
      >
        <p className="typo-body1-r-15">{message}</p>
        <Button
          leftIcon={null}
          onClick={isExpired || isMissing ? onHome : onRetry}
          rightIcon={null}
          size="l"
          variant="pri"
        >
          {isExpired || isMissing ? "처음으로" : "다시 시도"}
        </Button>
      </section>
    </main>
  );
}
