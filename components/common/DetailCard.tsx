import type { ComponentPropsWithoutRef } from "react";

import IcNext from "@/src/assets/icon/ic_next.svg";

import StationTag from "./StationTag";

interface DetailCardProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> {
  stations?: { stationName: string; lines: string[] }[];
  stationName: string;
  lines: string[];
  label?: string;
  showNextButton?: boolean;
  nextButtonLabel?: string;
  onNextClick?: ComponentPropsWithoutRef<"button">["onClick"];
}

/**
 * @component DetailCard
 *
 * @param {DetailCardProps} props - 역 이름, 노선 목록과 보조 문구입니다.
 * @returns {JSX.Element} - 가까운 지하철역의 상세 정보로 이동하는 카드입니다.
 * @example <DetailCard stationName="잠실역" lines={["2", "8"]} />
 * @note 여러 StationTag는 카드 배경색 테두리를 두고 2px씩 겹쳐 표시합니다.
 * @author 송은지
 */
export default function DetailCard({
  className = "",
  label = "근처 지하철 역",
  lines,
  nextButtonLabel,
  onNextClick,
  showNextButton = true,
  stationName,
  stations,
  ...props
}: DetailCardProps) {
  return (
    <div
      {...props}
      className={`flex min-h-[116px] w-full flex-col items-center justify-center gap-2 rounded-xl bg-gray-700 p-5 ${className}`}
    >
      <span className="typo-body1-m-15 text-center whitespace-nowrap text-gray-400">
        {label}
      </span>

      <span className="flex w-full flex-wrap items-center justify-center gap-2">
        {(stations?.length ? stations : [{ stationName, lines }]).map(
          (station, stationIndex) => (
            <span
              className="flex h-[22px] shrink-0 items-center gap-2"
              key={`${station.stationName}-${stationIndex}`}
            >
              {station.lines.length > 0 && (
                <span className="flex items-center [&>*+*]:-ml-0.5">
                  {station.lines.map((line, index) => (
                    <StationTag
                      className="[--station-tag-surface:var(--color-gray-700)]"
                      key={`${line}-${index}`}
                      line={line}
                    />
                  ))}
                </span>
              )}
              <span className="typo-head3-m-18 text-center whitespace-nowrap text-white">
                {station.stationName}
              </span>
            </span>
          ),
        )}

        {showNextButton && (
          <button
            aria-label={nextButtonLabel ?? `${stationName} 상세 보기`}
            className="group -m-3.5 flex size-11 shrink-0 items-center justify-center"
            onClick={onNextClick}
            type="button"
          >
            <IcNext
              aria-hidden="true"
              className="size-4 stroke-white group-hover:stroke-gray-100 group-active:stroke-gray-200"
              focusable="false"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.2}
            />
          </button>
        )}
      </span>
    </div>
  );
}
