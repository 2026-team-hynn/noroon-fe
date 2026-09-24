import type { ComponentPropsWithoutRef } from "react";

import IcEgg from "@/src/assets/icon/ic_egg.svg";

type EggScoreProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  score: number;
  variant?: "mobile" | "desktop";
};

/**
 * @component EggScore
 *
 * @param {EggScoreProps} props - 점수와 모바일/데스크탑 표시 형태입니다.
 * @returns {JSX.Element} - 달걀 아이콘과 지역 점수를 표시하는 배지입니다.
 * @example <EggScore score={82} />
 * @note 모바일은 36px, 데스크탑은 콘텐츠와 패딩에 맞춰 높이를 결정합니다.
 * @author 송은지
 */
export default function EggScore({
  className = "",
  score,
  variant = "mobile",
  ...props
}: EggScoreProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center bg-secon-900 ${
        variant === "desktop"
          ? "self-center rounded-[20px] py-2 pl-3 pr-4"
          : "h-9 rounded-[20px] py-1.5 pl-2 pr-3"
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
    </div>
  );
}
