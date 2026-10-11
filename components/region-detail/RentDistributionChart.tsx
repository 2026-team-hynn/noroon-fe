"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { COLORS } from "@/src/lib/colors";
import type { ContractType } from "@/src/types/housing";

type RentDistributionChartVariant = "dark" | "white";

interface RentDistributionChartProps {
  cityAverage: number | null;
  contractType?: ContractType;
  neighborhoodAverage: number | null;
  housingType: string;
  variant?: RentDistributionChartVariant;
}

interface DistributionPoint {
  percentile: number;
  city: number;
  neighborhood: number;
}

type RentDistributionChartStyle = CSSProperties &
  Record<`--rent-chart-${string}`, string>;

const RENT_CHART_GRAPH_TOP = 62;
const RENT_CHART_GRAPH_HEIGHT = 115;
const RENT_CHART_LABEL_OFFSET = 48;
const RENT_CHART_LABEL_MIN_TOP = 8;
const RENT_CHART_LABEL_MAX_TOP = 114;
const RENT_CHART_HORIZONTAL_INSET = 12;
const RENT_CHART_LABEL_COLLISION_GAP = 8;
const RENT_CHART_DEFAULT_LABEL_HEIGHT = 34;

interface ChartLabelPlacement {
  key: string;
  cityTop: number;
  neighborhoodTop: number;
}

/**
 * @function createRentDistributionChartStyle
 *
 * @param {RentDistributionChartVariant} variant - 차트 배경 테마입니다.
 * @returns {RentDistributionChartStyle} - 월세 분포 차트가 사용하는 색상 CSS variable입니다.
 * @example createRentDistributionChartStyle("white")
 * @note 동일한 차트 구조를 상세 페이지 다크 배경과 홈 사이드패널 화이트 배경에서 재사용합니다.
 * @author 목소연
 */
function createRentDistributionChartStyle(
  variant: RentDistributionChartVariant,
): RentDistributionChartStyle {
  const isWhiteVariant = variant === "white";

  return {
    "--rent-chart-bg": isWhiteVariant ? COLORS.gray[100] : COLORS.gray[700],
    "--rent-chart-caption": isWhiteVariant
      ? COLORS.gray[500]
      : COLORS.gray[300],
    "--rent-chart-city-fill": isWhiteVariant
      ? COLORS.gray[500]
      : COLORS.gray[100],
    "--rent-chart-city-label-bg": isWhiteVariant
      ? COLORS.gray[200]
      : COLORS.gray[100],
    "--rent-chart-city-label-text": COLORS.common.black,
    "--rent-chart-city-line": isWhiteVariant
      ? COLORS.gray[500]
      : COLORS.gray[100],
    "--rent-chart-grid": isWhiteVariant ? COLORS.gray[200] : COLORS.gray[500],
    "--rent-chart-neighborhood-fill": COLORS.pri[500],
    "--rent-chart-neighborhood-label-bg": COLORS.pri[700],
    "--rent-chart-neighborhood-label-text": COLORS.common.white,
    "--rent-chart-neighborhood-line": COLORS.pri[700],
  };
}

function gaussian(value: number, mean: number, deviation: number): number {
  return Math.exp(-0.5 * ((value - mean) / deviation) ** 2);
}

function createDistributionData(
  neighborhoodPosition: number,
  cityPosition: number,
  neighborhoodPeak: number,
  cityPeak: number,
): DistributionPoint[] {
  return Array.from({ length: 101 }, (_, percentile) => {
    return {
      percentile,
      neighborhood:
        gaussian(percentile, neighborhoodPosition, 16) * neighborhoodPeak,
      city: gaussian(percentile, cityPosition, 12.5) * cityPeak,
    };
  });
}

/**
 * @component RentDistributionChart
 *
 * @param {RentDistributionChartProps} props - 월세 평균값과 차트 테마입니다.
 * @returns {JSX.Element} - 동네와 서울시 평균 월세 분포를 비교하는 차트입니다.
 * @example <RentDistributionChart cityAverage={67} neighborhoodAverage={41} housingType="연립다세대" variant="white" />
 * @note 기본값은 지역 상세 페이지에 사용하는 dark 테마입니다.
 * @author 목소연
 */
export default function RentDistributionChart({
  cityAverage,
  contractType = "monthly",
  housingType,
  neighborhoodAverage,
  variant = "dark",
}: RentDistributionChartProps) {
  const [labelPlacement, setLabelPlacement] =
    useState<ChartLabelPlacement | null>(null);
  const chartRef = useRef<HTMLElement | null>(null);
  const neighborhoodLabelRef = useRef<HTMLSpanElement | null>(null);
  const cityLabelRef = useRef<HTMLSpanElement | null>(null);
  const gradientId = `rent-gradient-${useId().replaceAll(":", "")}`;
  const neighborhoodGradientId = `${gradientId}-neighborhood`;
  const cityGradientId = `${gradientId}-city`;
  const cityStrokeGradientId = `${gradientId}-city-stroke`;
  const neighborhoodMarkerGradientId = `${gradientId}-neighborhood-marker`;
  const cityMarkerGradientId = `${gradientId}-city-marker`;
  const bottomFadeGradientId = `${gradientId}-bottom-fade`;
  const bottomFadeMaskId = `${gradientId}-bottom-fade-mask`;
  const neighborhoodValueText = formatRentChartValue(
    neighborhoodAverage,
    contractType,
  );
  const cityValueText = formatRentChartValue(cityAverage, contractType);
  const chartMetrics = createRentChartMetrics({
    cityAverage,
    neighborhoodAverage,
  });
  const data = createDistributionData(
    chartMetrics.neighborhoodPosition,
    chartMetrics.cityPosition,
    chartMetrics.neighborhoodPeak,
    chartMetrics.cityPeak,
  );
  const chartStyle = createRentDistributionChartStyle(variant);
  const chartAnimationKey = `${housingType}-${cityAverage}-${neighborhoodAverage}-${variant}`;
  const labelLayoutKey = `${chartAnimationKey}-${contractType}`;

  useLayoutEffect(() => {
    const chart = chartRef.current;
    const cityLabel = cityLabelRef.current;
    const neighborhoodLabel = neighborhoodLabelRef.current;

    if (
      !chart ||
      !cityLabel ||
      !neighborhoodLabel ||
      !isFiniteNumber(cityAverage) ||
      !isFiniteNumber(neighborhoodAverage)
    ) {
      return;
    }

    const updateLabelPlacement = () => {
      const cityBounds = cityLabel.getBoundingClientRect();
      const neighborhoodBounds = neighborhoodLabel.getBoundingClientRect();
      const nextTops = resolveRentChartLabelTops({
        chartWidth: chart.getBoundingClientRect().width,
        cityAverage,
        cityLabel: {
          height: cityBounds.height,
          position: chartMetrics.cityPosition,
          top: chartMetrics.cityLabelTop,
          width: cityBounds.width,
        },
        neighborhoodAverage,
        neighborhoodLabel: {
          height: neighborhoodBounds.height,
          position: chartMetrics.neighborhoodPosition,
          top: chartMetrics.neighborhoodLabelTop,
          width: neighborhoodBounds.width,
        },
      });

      setLabelPlacement((previous) =>
        previous?.key === labelLayoutKey &&
        previous.cityTop === nextTops.cityTop &&
        previous.neighborhoodTop === nextTops.neighborhoodTop
          ? previous
          : { key: labelLayoutKey, ...nextTops },
      );
    };

    updateLabelPlacement();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const resizeObserver = new ResizeObserver(updateLabelPlacement);
    resizeObserver.observe(chart);
    resizeObserver.observe(cityLabel);
    resizeObserver.observe(neighborhoodLabel);

    return () => resizeObserver.disconnect();
  }, [
    chartMetrics.cityLabelTop,
    chartMetrics.cityPosition,
    chartMetrics.neighborhoodLabelTop,
    chartMetrics.neighborhoodPosition,
    cityAverage,
    labelLayoutKey,
    neighborhoodAverage,
  ]);

  return (
    <figure
      aria-label={`${housingType} ${contractType === "jeonse" ? "전세" : "월세"} 분포. 동네 평균 ${neighborhoodValueText}, 서울시 평균 ${cityValueText}`}
      className="pointer-events-none relative h-[207px] select-none overflow-hidden rounded-xl bg-[var(--rent-chart-bg)]"
      ref={chartRef}
      role="img"
      style={chartStyle}
    >
      <div className="absolute inset-x-3 bottom-[30px] top-[62px]">
        <ResponsiveContainer height="100%" width="100%">
          <ComposedChart
            key={chartAnimationKey}
            data={data}
            margin={{ bottom: 0, left: 0, right: 0, top: 0 }}
          >
            <defs>
              <linearGradient
                id={neighborhoodGradientId}
                x1="0"
                x2="0"
                y1="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--rent-chart-neighborhood-fill)"
                  stopOpacity={0.92}
                />
                <stop
                  offset="38%"
                  stopColor="var(--rent-chart-neighborhood-fill)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="72%"
                  stopColor="var(--rent-chart-neighborhood-fill)"
                  stopOpacity={0.32}
                />
                <stop
                  offset="100%"
                  stopColor="var(--rent-chart-neighborhood-fill)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient id={cityGradientId} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--rent-chart-city-fill)"
                  stopOpacity={0.24}
                />
                <stop
                  offset="42%"
                  stopColor="var(--rent-chart-city-fill)"
                  stopOpacity={0.15}
                />
                <stop
                  offset="76%"
                  stopColor="var(--rent-chart-city-fill)"
                  stopOpacity={0.05}
                />
                <stop
                  offset="100%"
                  stopColor="var(--rent-chart-city-fill)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient
                id={cityStrokeGradientId}
                x1="0"
                x2="1"
                y1="0"
                y2="0"
              >
                <stop
                  offset="0%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0}
                />
                <stop
                  offset="22%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0.72}
                />
                <stop offset="50%" stopColor="var(--rent-chart-city-line)" />
                <stop
                  offset="78%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient
                id={bottomFadeGradientId}
                x1="0"
                x2="0"
                y1="0"
                y2="1"
              >
                <stop offset="0%" stopColor="white" />
                <stop offset="52%" stopColor="white" />
                <stop offset="72%" stopColor="white" stopOpacity={0.82} />
                <stop offset="88%" stopColor="white" stopOpacity={0.35} />
                <stop offset="100%" stopColor="white" stopOpacity={0} />
              </linearGradient>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id={neighborhoodMarkerGradientId}
                x1="0"
                x2="0"
                y1="0"
                y2="115"
              >
                <stop offset="0%" stopColor="var(--rent-chart-neighborhood-line)" />
                <stop
                  offset="68%"
                  stopColor="var(--rent-chart-neighborhood-line)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--rent-chart-neighborhood-line)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient
                gradientUnits="userSpaceOnUse"
                id={cityMarkerGradientId}
                x1="0"
                x2="0"
                y1="0"
                y2="115"
              >
                <stop offset="0%" stopColor="var(--rent-chart-city-line)" />
                <stop
                  offset="68%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--rent-chart-city-line)"
                  stopOpacity={0}
                />
              </linearGradient>
              <mask id={bottomFadeMaskId}>
                <rect
                  fill={`url(#${bottomFadeGradientId})`}
                  height="100%"
                  width="100%"
                  x="0"
                  y="0"
                />
              </mask>
            </defs>
            <CartesianGrid
              horizontalCoordinatesGenerator={({ height }) => [
                0,
                height / 2,
                height,
              ]}
              stroke="var(--rent-chart-grid)"
              vertical={false}
            />
            <XAxis dataKey="percentile" domain={[0, 100]} hide type="number" />
            <YAxis domain={[0, 1]} hide type="number" />
            {chartMetrics.hasCityAverage ? (
              <Area
                animationBegin={120}
                animationDuration={900}
                animationEasing="ease-out"
                dataKey="city"
                fill={`url(#${cityGradientId})`}
                fillOpacity={1}
                isAnimationActive
                mask={`url(#${bottomFadeMaskId})`}
                stroke={`url(#${cityStrokeGradientId})`}
                strokeDasharray="5 4"
                strokeWidth={2}
                type="natural"
              />
            ) : null}
            {chartMetrics.hasNeighborhoodAverage ? (
              <Area
                animationBegin={80}
                animationDuration={820}
                animationEasing="ease-out"
                dataKey="neighborhood"
                fill={`url(#${neighborhoodGradientId})`}
                fillOpacity={1}
                isAnimationActive
                mask={`url(#${bottomFadeMaskId})`}
                stroke="none"
                type="natural"
              />
            ) : null}
            {chartMetrics.hasNeighborhoodAverage ? (
              <ReferenceLine
                segment={[
                  {
                    x: chartMetrics.neighborhoodPosition,
                    y: chartMetrics.neighborhoodPeak,
                  },
                  { x: chartMetrics.neighborhoodPosition, y: 0.06 },
                ]}
                stroke={`url(#${neighborhoodMarkerGradientId})`}
                strokeWidth={2}
              />
            ) : null}
            {chartMetrics.hasCityAverage ? (
              <ReferenceLine
                segment={[
                  { x: chartMetrics.cityPosition, y: chartMetrics.cityPeak },
                  { x: chartMetrics.cityPosition, y: 0.06 },
                ]}
                stroke={`url(#${cityMarkerGradientId})`}
                strokeDasharray="5 4"
                strokeWidth={2}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {chartMetrics.hasNeighborhoodAverage ? (
        <ChartValueLabel
          className="bg-[var(--rent-chart-neighborhood-label-bg)] text-[var(--rent-chart-neighborhood-label-text)] after:bg-[var(--rent-chart-neighborhood-label-bg)]"
          key={`${chartAnimationKey}-neighborhood`}
          labelRef={neighborhoodLabelRef}
          motionDelay={80}
          motionDuration={820}
          position={chartMetrics.neighborhoodPosition}
          top={
            labelPlacement?.key === labelLayoutKey
              ? labelPlacement.neighborhoodTop
              : chartMetrics.neighborhoodLabelTop
          }
          value={neighborhoodValueText}
        />
      ) : null}
      {chartMetrics.hasCityAverage ? (
        <ChartValueLabel
          className="bg-[var(--rent-chart-city-label-bg)] text-[var(--rent-chart-city-label-text)] after:bg-[var(--rent-chart-city-label-bg)]"
          key={`${chartAnimationKey}-city`}
          labelRef={cityLabelRef}
          motionDelay={120}
          motionDuration={900}
          position={chartMetrics.cityPosition}
          top={
            labelPlacement?.key === labelLayoutKey
              ? labelPlacement.cityTop
              : chartMetrics.cityLabelTop
          }
          value={cityValueText}
        />
      ) : null}

      <figcaption className="absolute inset-x-3 bottom-3 flex justify-between text-[var(--rent-chart-caption)] typo-caption1-r-11">
        <span>상위 100%</span>
        <span>상위 0%</span>
      </figcaption>
    </figure>
  );
}

interface RentChartMetrics {
  cityPeak: number;
  cityPosition: number;
  cityLabelTop: number;
  hasCityAverage: boolean;
  hasNeighborhoodAverage: boolean;
  neighborhoodLabelTop: number;
  neighborhoodPeak: number;
  neighborhoodPosition: number;
}

interface RentChartLabelBounds {
  height: number;
  position: number;
  top: number;
  width: number;
}

/**
 * @function resolveRentChartLabelTops
 * @param {object} params - 차트 너비와 두 라벨의 금액, 위치 및 크기입니다.
 * @returns {{ cityTop: number; neighborhoodTop: number }} - 겹침을 해소한 라벨 높이입니다.
 * @note 같은 금액이면 서울시 라벨을 위에 두고, 그 외에는 금액이 높은 쪽을 위에 둡니다.
 */
function resolveRentChartLabelTops({
  chartWidth,
  cityAverage,
  cityLabel,
  neighborhoodAverage,
  neighborhoodLabel,
}: {
  chartWidth: number;
  cityAverage: number;
  cityLabel: RentChartLabelBounds;
  neighborhoodAverage: number;
  neighborhoodLabel: RentChartLabelBounds;
}): { cityTop: number; neighborhoodTop: number } {
  const plotWidth = Math.max(0, chartWidth - 2 * RENT_CHART_HORIZONTAL_INSET);
  const centerDistance =
    (plotWidth * Math.abs(cityLabel.position - neighborhoodLabel.position)) /
    100;
  const horizontallyOverlapping =
    centerDistance < (cityLabel.width + neighborhoodLabel.width) / 2 + 4;
  const verticallyOverlapping =
    cityLabel.top <
      neighborhoodLabel.top +
        neighborhoodLabel.height +
        RENT_CHART_LABEL_COLLISION_GAP &&
    neighborhoodLabel.top <
      cityLabel.top + cityLabel.height + RENT_CHART_LABEL_COLLISION_GAP;

  if (
    cityAverage !== neighborhoodAverage &&
    !(horizontallyOverlapping && verticallyOverlapping)
  ) {
    return {
      cityTop: cityLabel.top,
      neighborhoodTop: neighborhoodLabel.top,
    };
  }

  const cityIsUpper = cityAverage >= neighborhoodAverage;
  const upperLabel = cityIsUpper ? cityLabel : neighborhoodLabel;
  const lowerLabel = cityIsUpper ? neighborhoodLabel : cityLabel;
  const lowerTop = clamp(
    lowerLabel.top,
    RENT_CHART_LABEL_MIN_TOP +
      upperLabel.height +
      RENT_CHART_LABEL_COLLISION_GAP,
    RENT_CHART_LABEL_MAX_TOP,
  );
  const upperTop = Math.min(
    upperLabel.top,
    lowerTop - upperLabel.height - RENT_CHART_LABEL_COLLISION_GAP,
  );

  return cityIsUpper
    ? { cityTop: upperTop, neighborhoodTop: lowerTop }
    : { cityTop: lowerTop, neighborhoodTop: upperTop };
}

/**
 * @function createRentChartMetrics
 *
 * @param {object} params - 서울시 평균과 선택 지역 평균 월세 값입니다.
 * @returns {RentChartMetrics} - 월세 값에 따라 계산된 분포 그래프 위치와 높이입니다.
 * @example createRentChartMetrics({ cityAverage: 67, neighborhoodAverage: 41 })
 * @note 값이 클수록 오른쪽에 위치하고, 두 값 중 큰 값이 더 높은 peak를 갖습니다.
 * @author 목소연
 */
function createRentChartMetrics({
  cityAverage,
  neighborhoodAverage,
}: {
  cityAverage: number | null;
  neighborhoodAverage: number | null;
}): RentChartMetrics {
  const hasCityAverage = isFiniteNumber(cityAverage);
  const hasNeighborhoodAverage = isFiniteNumber(neighborhoodAverage);
  const validValues = [cityAverage, neighborhoodAverage].filter(
    isFiniteNumber,
  );

  if (validValues.length === 0) {
    return {
      cityLabelTop: 12,
      cityPeak: 0,
      cityPosition: 58,
      hasCityAverage,
      hasNeighborhoodAverage,
      neighborhoodLabelTop: 42,
      neighborhoodPeak: 0,
      neighborhoodPosition: 42,
    };
  }

  const minValue = Math.min(...validValues);
  const maxValue = Math.max(...validValues);

  if (maxValue === minValue) {
    const cityPeak = hasCityAverage ? 0.76 : 0;
    const neighborhoodPeak = hasNeighborhoodAverage ? 0.76 : 0;
    const hasBothAverages = hasCityAverage && hasNeighborhoodAverage;

    return {
      cityLabelTop: hasBothAverages
        ? RENT_CHART_LABEL_MIN_TOP
        : hasCityAverage
          ? createRentChartLabelTop(cityPeak)
          : 12,
      cityPeak,
      cityPosition:
        hasCityAverage && hasNeighborhoodAverage
          ? 56
          : hasCityAverage
            ? 50
            : 64,
      hasCityAverage,
      hasNeighborhoodAverage,
      neighborhoodLabelTop: hasBothAverages
        ? RENT_CHART_LABEL_MIN_TOP +
          RENT_CHART_DEFAULT_LABEL_HEIGHT +
          RENT_CHART_LABEL_COLLISION_GAP
        : hasNeighborhoodAverage
          ? createRentChartLabelTop(neighborhoodPeak)
          : 42,
      neighborhoodPeak,
      neighborhoodPosition:
        hasCityAverage && hasNeighborhoodAverage
          ? 44
          : hasNeighborhoodAverage
            ? 50
            : 36,
    };
  }

  const valueRange = Math.max(1, maxValue - minValue);
  const cityPeak = createRentChartPeak(cityAverage, minValue, valueRange);
  const cityPosition = createRentChartPosition(
    cityAverage,
    minValue,
    valueRange,
  );
  const neighborhoodPeak = createRentChartPeak(
    neighborhoodAverage,
    minValue,
    valueRange,
  );
  const neighborhoodPosition = createRentChartPosition(
    neighborhoodAverage,
    minValue,
    valueRange,
  );

  return {
    cityLabelTop: hasCityAverage ? createRentChartLabelTop(cityPeak) : 12,
    cityPeak,
    cityPosition,
    hasCityAverage,
    hasNeighborhoodAverage,
    neighborhoodLabelTop: hasNeighborhoodAverage
      ? createRentChartLabelTop(neighborhoodPeak)
      : 42,
    neighborhoodPeak,
    neighborhoodPosition,
  };
}

/**
 * @function createRentChartPosition
 *
 * @param {number | null} value - 월세 평균값입니다.
 * @param {number} minValue - 비교 대상 중 가장 낮은 월세입니다.
 * @param {number} valueRange - 비교 대상 월세 범위입니다.
 * @returns {number} - 차트 x축에 사용할 0~100 위치입니다.
 * @example createRentChartPosition(56, 48, 20)
 * @author 목소연
 */
function createRentChartPosition(
  value: number | null,
  minValue: number,
  valueRange: number,
): number {
  if (!isFiniteNumber(value)) {
    return 50;
  }

  return 28 + ((value - minValue) / valueRange) * 44;
}

/**
 * @function createRentChartPeak
 *
 * @param {number | null} value - 월세 평균값입니다.
 * @param {number} minValue - 비교 대상 중 가장 낮은 월세입니다.
 * @param {number} valueRange - 비교 대상 월세 범위입니다.
 * @returns {number} - 차트 y축에 사용할 peak 높이입니다.
 * @example createRentChartPeak(67, 41, 26)
 * @author 목소연
 */
function createRentChartPeak(
  value: number | null,
  minValue: number,
  valueRange: number,
): number {
  if (!isFiniteNumber(value)) {
    return 0;
  }

  return 0.54 + ((value - minValue) / valueRange) * 0.43;
}

/**
 * @function createRentChartLabelTop
 *
 * @param {number} peak - 차트 y축에 사용하는 peak 높이입니다.
 * @returns {number} - 말풍선 라벨의 top 픽셀 위치입니다.
 * @example createRentChartLabelTop(0.76)
 * @note 그래프 높이가 달라질 때 말풍선도 peak 지점에 맞춰 함께 이동합니다.
 * @author 목소연
 */
function createRentChartLabelTop(peak: number): number {
  const peakY = RENT_CHART_GRAPH_TOP + (1 - peak) * RENT_CHART_GRAPH_HEIGHT;

  return clamp(
    peakY - RENT_CHART_LABEL_OFFSET,
    RENT_CHART_LABEL_MIN_TOP,
    RENT_CHART_LABEL_MAX_TOP,
  );
}

/**
 * @function clamp
 *
 * @param {number} value - 제한할 숫자입니다.
 * @param {number} min - 최소값입니다.
 * @param {number} max - 최대값입니다.
 * @returns {number} - 최소/최대 범위 안으로 보정된 숫자입니다.
 * @example clamp(120, 8, 114)
 * @author 목소연
 */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * @function isFiniteNumber
 *
 * @param {unknown} value - 검사할 값입니다.
 * @returns {value is number} - 유한한 숫자 여부입니다.
 * @example isFiniteNumber(56)
 * @author 목소연
 */
function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * @function formatRentChartValue
 *
 * @param {number | null} value - API에서 받은 월세 평균값입니다.
 * @returns {string} - 차트 말풍선에 표시할 월세 문구입니다.
 * @example formatRentChartValue(56)
 * @note 값이 없을 때 0으로 대체하지 않고 데이터 없음 상태를 표시합니다.
 * @author 목소연
 */
function formatRentChartValue(
  value: number | null,
  contractType: ContractType,
): string {
  return typeof value === "number" && Number.isFinite(value)
    ? contractType === "jeonse"
      ? `${value.toLocaleString("ko-KR", { maximumFractionDigits: 2 })}억 원`
      : `${Math.round(value).toLocaleString("ko-KR")}만 원`
    : "데이터 없음";
}

function ChartValueLabel({
  className,
  labelRef,
  motionDelay = 0,
  motionDuration,
  position,
  top,
  value,
}: {
  className: string;
  labelRef: Ref<HTMLSpanElement>;
  motionDelay?: number;
  motionDuration: number;
  position: number;
  top: number;
  value: string;
}) {
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    let nextAnimationFrameId = 0;
    const animationFrameId = requestAnimationFrame(() => {
      nextAnimationFrameId = requestAnimationFrame(() => setIsAnimated(true));
    });

    return () => {
      cancelAnimationFrame(animationFrameId);
      cancelAnimationFrame(nextAnimationFrameId);
    };
  }, []);

  return (
    <span
      className={`absolute z-10 isolate -translate-x-1/2 whitespace-nowrap rounded-lg px-3 py-2 typo-body3-r-13 after:absolute after:bottom-[-6px] after:left-1/2 after:-z-10 after:size-[14px] after:-translate-x-1/2 after:rotate-45 after:rounded-[2px] ${
        isAnimated
          ? "translate-y-0 opacity-100 transition-all ease-out motion-reduce:transition-none"
          : "translate-y-2 opacity-0"
      } ${className}`}
      ref={labelRef}
      style={{
        left: `calc(${RENT_CHART_HORIZONTAL_INSET}px + (100% - ${RENT_CHART_HORIZONTAL_INSET * 2}px) * ${position / 100})`,
        top,
        transitionDelay: `${motionDelay}ms`,
        transitionDuration: `${motionDuration}ms`,
      }}
    >
      {value}
    </span>
  );
}
