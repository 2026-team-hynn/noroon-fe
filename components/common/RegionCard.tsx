import type { ComponentPropsWithoutRef, MouseEventHandler } from "react";

import IcMap from "@/src/assets/icon/ic_map.svg";
import IcRight from "@/src/assets/icon/ic_right.svg";

import EggScore from "./EggScore";
import RegionCardMapPreview from "./RegionCardMapPreview";
import type { StaticRegionMapRegion } from "./StaticRegionMap";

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
  housingCost: string;
  housingCostLabel: string;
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
  showMap?: boolean;
  fitMapHeight?: boolean;
  showMapLabel?: boolean;
  mapPlaceholder?: boolean;
  mapImageAlt?: string;
  mapImageClassName?: string;
  mapImageSrc?: string;
  mapRegionCode?: string;
  mapRegionName?: string;
  mapCenterLat?: number;
  mapCenterLng?: number;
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
  layout: "mobile" | "desktop";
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
 * @example
 * <RegionCard
 *   variant="similar"
 *   theme="dark"
 *   regionName="암사동"
 *   districtName="강동구"
 *   housingCost="56만 원"
 *   housingCostLabel="평균 월세"
 *   destinationLabel="수유역까지"
 *   travelTime="1시간 40분"
 *   categoryScores={{ traffic: 43, convenience: 58, safety: 58, noise: 82 }}
 * />
 * @note map/desktop은 동일한 정보를 지도와 패널의 좌우 레이아웃으로 표시합니다.
 * @author 목소연
 */
export default function RegionCard({
  housingCost,
  housingCostLabel,
  categoryScores,
  className = "",
  destinationLabel,
  districtName,
  eggScore,
  layout = "mobile",
  showMap = true,
  fitMapHeight = false,
  showMapLabel = true,
  mapPlaceholder = false,
  mapImageAlt,
  mapImageClassName,
  mapImageSrc,
  mapCenterLat,
  mapCenterLng,
  mapRegionCode,
  mapRegionName,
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
    layout,
    housingCost,
    housingCostLabel,
    categoryScores,
    destinationLabel,
    districtName,
    eggScore,
    rank,
    regionName,
    theme,
    travelTime,
  };
  const mapRegion: StaticRegionMapRegion | undefined = mapRegionCode
    ? {
        center_lat: mapCenterLat,
        center_lng: mapCenterLng,
        region_code: mapRegionCode,
        region_name: mapRegionName ?? regionName,
      }
    : undefined;

  if (variant === "map" && layout === "desktop") {
    return (
      <article
        {...props}
        className={`grid h-[252px] w-full max-w-[992px] grid-cols-[minmax(0,1fr)_404px] items-stretch gap-4 ${className}`}
      >
        <MapPreview
          className="h-full w-full min-w-0"
          imageAlt={mapImageAlt}
          imageClassName={mapImageClassName}
          imageSrc={mapImageSrc}
          onClick={onMapClick}
          region={mapRegion}
          showRegionLabel={showMapLabel}
        />
        <div className="flex h-full w-[404px] items-center justify-center rounded-xl bg-gray-700 p-5">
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
        {variant === "map" && showMap && (
          <div
            data-region-card-map
            className={`relative w-full shrink-0 [&>button]:absolute [&>button]:inset-0 ${fitMapHeight ? "h-[var(--similar-map-height,0px)]" : "aspect-[304/200]"}`}
          >
            {!mapPlaceholder && (
              <MapPreview
                className="h-full w-full"
                imageAlt={mapImageAlt}
                imageClassName={mapImageClassName}
                imageSrc={mapImageSrc}
                onClick={onMapClick}
                region={mapRegion}
                showRegionLabel={showMapLabel}
              />
            )}
          </div>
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

function RegionCardContent({
  layout,
  housingCost,
  housingCostLabel,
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
        {eggScore !== undefined && (
          <EggScore score={eggScore} variant={layout} />
        )}
      </div>

      <div className="flex h-16 w-full gap-2">
        <RegionMetric
          label={housingCostLabel}
          theme={theme}
          value={housingCost}
        />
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
              <span
                className={`typo-body1-r-15 ${
                  isLight ? "text-gray-500" : "text-white"
                }`}
              >
                {label}
              </span>
              <span
                className={`typo-body1-m-15 ${
                  isLight ? "text-black" : "text-pri-700"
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
        className={`group flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border-[1.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500 ${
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
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </button>

      <button
        className={`group flex h-[42px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-[1.5px] px-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500 typo-body1-m-15 ${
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
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
        />
      </button>
    </div>
  );
}

interface MapPreviewProps {
  className?: string;
  imageAlt?: string;
  imageClassName?: string;
  imageSrc?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  region?: StaticRegionMapRegion;
  showRegionLabel?: boolean;
}

function MapPreview({
  className = "",
  imageAlt = "지역 지도",
  imageClassName = "h-full w-full object-cover",
  imageSrc,
  onClick,
  region,
  showRegionLabel,
}: MapPreviewProps) {
  return (
    <RegionCardMapPreview
      className={className}
      imageAlt={imageAlt}
      imageClassName={imageClassName}
      imageSrc={imageSrc}
      onClick={onClick}
      region={region}
      showRegionLabel={showRegionLabel}
    />
  );
}
