import IcErrorX from "@/src/assets/icon/ic_error_x.svg";
import IcHousingEmpty from "@/src/assets/icon/ic_housing_empty.svg";

interface HousingCostEmptyStateProps {
  regionName: string;
  variant?: "dark" | "light";
}

/**
 * @component HousingCostEmptyState
 * @param {HousingCostEmptyStateProps} props - 주거비 데이터가 없는 지역의 이름입니다.
 * @returns {JSX.Element} - 주거비 그래프를 대신하는 빈 상태입니다.
 * @example <HousingCostEmptyState regionName="수유동" variant="light" />
 */
export default function HousingCostEmptyState({
  regionName,
  variant = "dark",
}: HousingCostEmptyStateProps) {
  const isLight = variant === "light";

  return (
    <div
      className={`flex h-[208px] flex-col items-center justify-center gap-3 rounded-xl px-3 py-6 ${isLight ? "bg-gray-100" : "bg-gray-700"}`}
    >
      <div
        aria-hidden="true"
        className="flex size-[100px] shrink-0 items-center justify-center"
      >
        {isLight ? <IcErrorX className="size-[100px]" /> : <IcHousingEmpty />}
      </div>
      <p
        className={`max-w-full text-center typo-body1-r-15 ${isLight ? "text-gray-600" : "text-gray-100"}`}
      >
        <span className="block break-keep">
          {regionName}의 주거비 정보가 충분하지 않아서
        </span>
        <span className="block">객관적인 비교가 어려워요.</span>
      </p>
    </div>
  );
}
