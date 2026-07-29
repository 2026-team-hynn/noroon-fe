import type { ComponentPropsWithoutRef, MouseEventHandler } from "react";

import IcMap from "@/src/assets/icon/ic_map.svg";
import IcRight from "@/src/assets/icon/ic_right.svg";

import EggScore from "./EggScore";

interface RegionCategoryScores {
  traffic: number;
  convenience: number;
  safety: number;
  noise: number;
}

interface RegionCardData {
  rank?: number;
  regionName: string;
  districtName: string;
  averageRent: string;
  destinationLabel: string;
  travelTime: string;
  categoryScores: RegionCategoryScores;
}

interface RegionCardBaseProps
  extends
    Omit<ComponentPropsWithoutRef<"article">, "children">,
    RegionCardData {
  onMapClick?: MouseEventHandler<HTMLButtonElement>;
  onDetailClick?: MouseEventHandler<HTMLButtonElement>;
}

type RegionCardProps =
  | (RegionCardBaseProps & {
      variant: "similar";
      theme: "dark" | "light";
      layout?: never;
      eggScore?: never;
    })
  | (RegionCardBaseProps & {
      variant: "map";
      theme?: "dark";
      layout?: "mobile";
      eggScore: number;
    })
  | (RegionCardBaseProps & {
      variant: "map";
      theme?: "dark";
      layout: "desktop";
      eggScore: number;
    });

interface RegionCardContentProps extends RegionCardData {
  theme: "dark" | "light";
  eggScore?: number;
}

const CATEGORY_ITEMS: Array<{
  key: keyof RegionCategoryScores;
  label: string;
}> = [
  { key: "traffic", label: "교통" },
  { key: "convenience", label: "생활편의" },
  { key: "safety", label: "안전" },
  { key: "noise", label: "소음" },
];

/**
 * @component RegionCard
 *
 * @param {RegionCardProps} props - 지역 정보와 카드 표현 방식입니다.
 * @returns {JSX.Element} - 지역 순위, 생활 정보와 지도를 조합한 카드입니다.
 * @note map/desktop은 동일한 정보를 지도와 패널의 좌우 레이아웃으로 표시합니다.
 */
export default function RegionCard({
  averageRent,
  categoryScores,
  className = "",
  destinationLabel,
  districtName,
  eggScore,
  layout = "mobile",
  onDetailClick,
  onMapClick,
  rank,
  regionName,
  theme = "dark",
  travelTime,
  variant,
  ...props
}: RegionCardProps) {
  const contentProps: RegionCardContentProps = {
    averageRent,
    categoryScores,
    destinationLabel,
    districtName,
    eggScore,
    rank,
    regionName,
    theme,
    travelTime,
  };

  if (variant === "map" && layout === "desktop") {
    return (
      <article
        {...props}
        className={`flex w-[992px] max-w-full items-stretch gap-4 ${className}`}
      >
        <MapPreview
          className="w-[572px] max-w-full self-stretch"
          onClick={onMapClick}
        />
        <div className="flex w-[404px] max-w-full items-center justify-center rounded-xl bg-gray-700 p-5">
          <div className="flex w-full flex-col gap-5">
            <RegionCardContent {...contentProps} />
            <RegionCardActions
              onDetailClick={onDetailClick}
              onMapClick={onMapClick}
              theme="dark"
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      {...props}
      className={`flex w-full max-w-[328px] flex-col justify-center rounded-xl p-3 ${
        theme === "light" ? "bg-white" : "bg-gray-700"
      } ${className}`}
    >
      <div className="flex w-full flex-col gap-5">
        <RegionCardContent {...contentProps} />
        {variant === "map" && (
          <MapPreview
            className="aspect-[304/200] w-full"
            onClick={onMapClick}
          />
        )}
        <RegionCardActions
          onDetailClick={onDetailClick}
          onMapClick={onMapClick}
          theme={theme}
        />
      </div>
    </article>
  );
}

/**
 * @component RegionCardContent
 *
 * @param {RegionCardContentProps} props - 카드에 공통으로 표시할 지역 정보입니다.
 * @returns {JSX.Element} - 헤더, 통계와 카테고리 점수를 묶은 영역입니다.
 */
function RegionCardContent({
  averageRent,
  categoryScores,
  destinationLabel,
  districtName,
  eggScore,
  rank,
  regionName,
  theme,
  travelTime,
}: RegionCardContentProps) {
  const isLight = theme === "light";

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          {rank !== undefined && (
            <span className="typo-head1-sb-24 text-pri-500">{rank}</span>
          )}
          <span
            className={`typo-head1-m-24 ${isLight ? "text-black" : "text-white"}`}
          >
            {regionName}
          </span>
          <span
            className={`typo-body1-r-15 ${isLight ? "text-black" : "text-white"}`}
          >
            {districtName}
          </span>
        </div>
        {eggScore !== undefined && <EggScore score={eggScore} />}
      </div>

      <div className="flex h-16 w-full gap-2">
        <RegionMetric label="평균 월세" theme={theme} value={averageRent} />
        <RegionMetric
          label={destinationLabel}
          theme={theme}
          value={travelTime}
        />
      </div>

      <div className="flex w-full items-center gap-2">
        {CATEGORY_ITEMS.map(({ key, label }, index) => (
          <div className="contents" key={key}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`h-4 w-px ${
                  isLight ? "bg-gray-200" : "bg-gray-600"
                }`}
              />
            )}
            <span className="flex items-center gap-1 whitespace-nowrap">
              <span className="typo-body1-r-15 text-gray-400">{label}</span>
              <span
                className={`typo-body1-m-15 ${
                  isLight ? "text-black" : "text-white"
                }`}
              >
                {categoryScores[key]}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface RegionMetricProps {
  label: string;
  value: string;
  theme: "dark" | "light";
}

/**
 * @component RegionMetric
 *
 * @param {RegionMetricProps} props - 통계 이름, 값과 테마입니다.
 * @returns {JSX.Element} - RegionCard 내부의 통계 박스입니다.
 */
function RegionMetric({ label, theme, value }: RegionMetricProps) {
  const isLight = theme === "light";

  return (
    <div
      className={`flex min-w-0 flex-1 flex-col items-center justify-center rounded-lg ${
        isLight ? "bg-gray-100" : "bg-gray-600"
      }`}
    >
      <span
        className={`typo-body3-r-13 whitespace-nowrap ${
          isLight ? "text-gray-500" : "text-gray-300"
        }`}
      >
        {label}
      </span>
      <span
        className={`typo-body1-m-15 whitespace-nowrap ${
          isLight ? "text-gray-700" : "text-white"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

interface RegionCardActionsProps {
  theme: "dark" | "light";
  onMapClick?: MouseEventHandler<HTMLButtonElement>;
  onDetailClick?: MouseEventHandler<HTMLButtonElement>;
}

/**
 * @component RegionCardActions
 *
 * @param {RegionCardActionsProps} props - 테마와 버튼 클릭 동작입니다.
 * @returns {JSX.Element} - 지도와 상세 분석 액션 버튼 영역입니다.
 */
function RegionCardActions({
  onDetailClick,
  onMapClick,
  theme,
}: RegionCardActionsProps) {
  const isLight = theme === "light";

  return (
    <div className="flex h-11 w-full items-center gap-2">
      <button
        aria-label="지도 보기"
        className={`group flex size-10 shrink-0 items-center justify-center rounded-lg border-[1.5px] ${
          isLight
            ? "border-gray-200 bg-white hover:bg-gray-50 active:bg-gray-100"
            : "border-white bg-gray-700 hover:bg-gray-800 active:bg-gray-900"
        }`}
        onClick={onMapClick}
        type="button"
      >
        <IcMap
          aria-hidden="true"
          className={`size-5 ${isLight ? "stroke-gray-400" : "stroke-white"}`}
          focusable="false"
          strokeWidth={1.5}
        />
      </button>

      <button
        className={`group flex h-[42px] min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border-[1.5px] px-4 typo-body1-m-15 ${
          isLight
            ? "border-pri-400 bg-pri-400 text-black hover:border-pri-500 hover:bg-pri-500 active:border-pri-600 active:bg-pri-600"
            : "border-pri-500 bg-gray-700 text-white hover:border-pri-600 hover:bg-gray-800 active:bg-gray-900"
        }`}
        onClick={onDetailClick}
        type="button"
      >
        상세 분석
        <IcRight
          aria-hidden="true"
          className={`size-3 ${isLight ? "stroke-black" : "stroke-white"}`}
          focusable="false"
          strokeWidth={1.2}
        />
      </button>
    </div>
  );
}

interface MapPreviewProps {
  className?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/**
 * @component MapPreview
 *
 * @param {MapPreviewProps} props - 지도 영역의 크기와 클릭 동작입니다.
 * @returns {JSX.Element} - RegionCard에서 사용하는 회색 지도 플레이스홀더입니다.
 */
function MapPreview({ className = "", onClick }: MapPreviewProps) {
  return (
    <button
      aria-label="지역 지도 보기"
      className={`overflow-hidden rounded-lg bg-gray-200 ${className}`}
      onClick={onClick}
      type="button"
    />
  );
}
