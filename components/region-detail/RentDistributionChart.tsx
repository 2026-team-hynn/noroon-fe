"use client";

import { useEffect, useId, useState, type CSSProperties } from "react";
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

type RentDistributionChartVariant = "dark" | "white";

interface RentDistributionChartProps {
  cityAverage: number;
  neighborhoodAverage: number;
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
): DistributionPoint[] {
  return Array.from({ length: 101 }, (_, percentile) => {
    return {
      percentile,
      neighborhood: gaussian(percentile, neighborhoodPosition, 16) * 0.72,
      city: gaussian(percentile, cityPosition, 12.5) * 0.97,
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
  housingType,
  neighborhoodAverage,
  variant = "dark",
}: RentDistributionChartProps) {
  const [isChartAnimated, setIsChartAnimated] = useState(false);
  const gradientId = `rent-gradient-${useId().replaceAll(":", "")}`;
  const neighborhoodGradientId = `${gradientId}-neighborhood`;
  const cityGradientId = `${gradientId}-city`;
  const cityStrokeGradientId = `${gradientId}-city-stroke`;
  const neighborhoodMarkerGradientId = `${gradientId}-neighborhood-marker`;
  const cityMarkerGradientId = `${gradientId}-city-marker`;
  const bottomFadeGradientId = `${gradientId}-bottom-fade`;
  const bottomFadeMaskId = `${gradientId}-bottom-fade-mask`;
  const neighborhoodPosition = 43.4;
  const cityPosition = 70.3;
  const data = createDistributionData(neighborhoodPosition, cityPosition);
  const chartStyle = createRentDistributionChartStyle(variant);
  const chartAnimationKey = `${housingType}-${cityAverage}-${neighborhoodAverage}-${variant}`;

  useEffect(() => {
    let animationFrameId = 0;
    let nextAnimationFrameId = 0;

    animationFrameId = requestAnimationFrame(() => {
      setIsChartAnimated(false);
      nextAnimationFrameId = requestAnimationFrame(() => {
        setIsChartAnimated(true);
      });
    });

    return () => {
      cancelAnimationFrame(animationFrameId);
      cancelAnimationFrame(nextAnimationFrameId);
    };
  }, [chartAnimationKey]);

  return (
    <figure
      aria-label={`${housingType} 월세 분포. 수유동 평균 ${neighborhoodAverage}만 원, 서울시 평균 ${cityAverage}만 원`}
      className="pointer-events-none relative h-[207px] select-none overflow-hidden rounded-xl bg-[var(--rent-chart-bg)]"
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
            <ReferenceLine
              segment={[
                { x: neighborhoodPosition, y: 0.72 },
                { x: neighborhoodPosition, y: 0.06 },
              ]}
              stroke={`url(#${neighborhoodMarkerGradientId})`}
              strokeWidth={2}
            />
            <ReferenceLine
              segment={[
                { x: cityPosition, y: 0.97 },
                { x: cityPosition, y: 0.06 },
              ]}
              stroke={`url(#${cityMarkerGradientId})`}
              strokeDasharray="5 4"
              strokeWidth={2}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <ChartValueLabel
        className="top-[39px] bg-[var(--rent-chart-neighborhood-label-bg)] text-[var(--rent-chart-neighborhood-label-text)] after:bg-[var(--rent-chart-neighborhood-label-bg)]"
        isAnimated={isChartAnimated}
        position={neighborhoodPosition}
        value={`${neighborhoodAverage}만 원`}
      />
      <ChartValueLabel
        className="top-3 bg-[var(--rent-chart-city-label-bg)] text-[var(--rent-chart-city-label-text)] after:bg-[var(--rent-chart-city-label-bg)]"
        isAnimated={isChartAnimated}
        motionDelay={120}
        position={cityPosition}
        value={`${cityAverage}만 원`}
      />

      <figcaption className="absolute inset-x-3 bottom-3 flex justify-between text-[var(--rent-chart-caption)] typo-caption1-r-11">
        <span>상위 100%</span>
        <span>상위 0%</span>
      </figcaption>
    </figure>
  );
}

function ChartValueLabel({
  className,
  isAnimated,
  motionDelay = 0,
  position,
  value,
}: {
  className: string;
  isAnimated: boolean;
  motionDelay?: number;
  position: number;
  value: string;
}) {
  return (
    <span
      className={`absolute z-10 isolate -translate-x-1/2 rounded-lg px-3 py-2 transition-all duration-500 ease-out motion-reduce:transition-none typo-body3-r-13 after:absolute after:bottom-[-6px] after:left-1/2 after:-z-10 after:size-[14px] after:-translate-x-1/2 after:rotate-45 after:rounded-[2px] ${
        isAnimated ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      } ${className}`}
      style={{
        left: `calc(12px + (100% - 24px) * ${position / 100})`,
        transitionDelay: `${motionDelay}ms`,
      }}
    >
      {value}
    </span>
  );
}
