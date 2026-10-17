import Toast from "./Toast";
import IcCompareLimit from "@/src/assets/icon/ic_compare_limit.svg";

export type CompareNoticeReason = "limit" | "duplicate";

interface CompareNoticeToastProps {
  reason: CompareNoticeReason;
  className?: string;
}

export default function CompareNoticeToast({
  reason,
  className,
}: CompareNoticeToastProps) {
  return (
    <Toast
      className={className}
      icon={<IcCompareLimit aria-hidden="true" className="shrink-0" />}
      message={
        reason === "duplicate"
          ? "이미 비교함에 담은 동네예요"
          : "최대 3개까지만 비교 가능해요"
      }
    />
  );
}
