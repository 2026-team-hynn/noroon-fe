import type { ComponentPropsWithoutRef } from "react";

import IcEgg from "@/src/assets/icon/ic_egg.svg";

type EggScoreBaseProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  score: number;
};

type EggScoreProps = EggScoreBaseProps &
  (
     | {
         size?: "small";
         topPercent?: never;
       }
     | {
         size: "large";
         topPercent?: number | null;
       }
  );

/**
 * @component EggScore
 *
 * @param {EggScoreProps} props - 점수와 크기별 표시 정보입니다.
 * @returns {JSX.Element} - 달걀 아이콘과 지역 점수를 표시하는 배지입니다.
 * @example <EggScore score={82} />
 * @note large 크기에서는 점수 아래에 상위 비율을 함께 표시합니다.
 * @author 송은지
 */
export default function EggScore({
  className = "",
  score,
  size = "small",
  topPercent,
  ...props
}: EggScoreProps) {
  const isLarge = size === "large";

  return (
    <div
      className={`flex flex-col items-center justify-center bg-secon-900 py-1.5 pl-2 pr-3 ${
        isLarge ? "h-[57px] w-[100px] rounded-[28px]" : "h-9 rounded-[20px]"
      } ${className}`}
      {...props}
    >
      <div className="flex items-center gap-1">
        <IcEgg
          aria-hidden="true"
          className="size-6 shrink-0"
          focusable="false"
        />
        <span className="typo-body1-m-15 whitespace-nowrap text-white">
          {score}점
        </span>
      </div>
      {isLarge && typeof topPercent === "number" && (
        <span className="typo-caption1-r-11 whitespace-nowrap text-secon-100">
          상위 {topPercent}%
        </span>
      )}
    </div>
  );
}
