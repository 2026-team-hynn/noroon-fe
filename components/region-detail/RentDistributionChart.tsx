"use client";

import { useId } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

interface RentDistributionChartProps {
  cityAverage: number;
  neighborhoodAverage: number;
  housingType: string;
}

interface DistributionPoint {
  percentile: number;
  city: number;
  neighborhood: number;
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
 * @returns {JSX.Element} 동네와 서울시 평균 월세 분포를 비교하는 차트입니다.
 * @author 송은지
 */
export default function RentDistributionChart({
  cityAverage,
  housingType,
  neighborhoodAverage,
}: RentDistributionChartProps) {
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

  return (
    <figure
      aria-label={`${housingType} 월세 분포. 수유동 평균 ${neighborhoodAverage}만 원, 서울시 평균 ${cityAverage}만 원`}
      className="pointer-events-none relative h-[207px] select-none overflow-hidden rounded-xl bg-gray-700"
      role="img"
    >
      <div className="absolute inset-x-3 bottom-[30px] top-[62px]">
        <ResponsiveContainer height="100%" width="100%">
          <ComposedChart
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
                  stopColor="var(--color-pri-500)"
                  stopOpacity={0.92}
                />
                <stop
                  offset="38%"
                  stopColor="var(--color-pri-500)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="72%"
                  stopColor="var(--color-pri-500)"
                  stopOpacity={0.32}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-pri-500)"
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient id={cityGradientId} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.24}
                />
                <stop
                  offset="42%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.15}
                />
                <stop
                  offset="76%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.05}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-gray-100)"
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
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0}
                />
                <stop
                  offset="22%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.72}
                />
                <stop offset="50%" stopColor="var(--color-gray-100)" />
                <stop
                  offset="78%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-gray-100)"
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
                <stop offset="0%" stopColor="var(--color-pri-600)" />
                <stop
                  offset="68%"
                  stopColor="var(--color-pri-600)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-pri-600)"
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
                <stop offset="0%" stopColor="var(--color-gray-100)" />
                <stop
                  offset="68%"
                  stopColor="var(--color-gray-100)"
                  stopOpacity={0.72}
                />
                <stop
                  offset="100%"
                  stopColor="var(--color-gray-100)"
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
              stroke="var(--color-gray-500)"
              vertical={false}
            />
            <XAxis dataKey="percentile" domain={[0, 100]} hide type="number" />
            <YAxis domain={[0, 1]} hide type="number" />
            <Area
              dataKey="city"
              fill={`url(#${cityGradientId})`}
              fillOpacity={1}
              isAnimationActive={false}
              mask={`url(#${bottomFadeMaskId})`}
              stroke={`url(#${cityStrokeGradientId})`}
              strokeDasharray="5 4"
              strokeWidth={2}
              type="natural"
            />
            <Area
              dataKey="neighborhood"
              fill={`url(#${neighborhoodGradientId})`}
              fillOpacity={1}
              isAnimationActive={false}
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
        className="top-[39px] bg-pri-700 text-white after:bg-pri-700"
        position={neighborhoodPosition}
        value={`${neighborhoodAverage}만 원`}
      />
      <ChartValueLabel
        className="top-3 bg-gray-100 text-black after:bg-gray-100"
        position={cityPosition}
        value={`${cityAverage}만 원`}
      />

      <figcaption className="absolute inset-x-3 bottom-3 flex justify-between typo-caption1-r-11 text-gray-300">
        <span>상위 100%</span>
        <span>상위 0%</span>
      </figcaption>
    </figure>
  );
}

function ChartValueLabel({
  className,
  position,
  value,
}: {
  className: string;
  position: number;
  value: string;
}) {
  return (
    <span
      className={`absolute z-10 isolate -translate-x-1/2 rounded-lg px-3 py-2 typo-body3-r-13 after:absolute after:bottom-[-6px] after:left-1/2 after:-z-10 after:size-[14px] after:-translate-x-1/2 after:rotate-45 after:rounded-[2px] ${className}`}
      style={{ left: `calc(12px + (100% - 24px) * ${position / 100})` }}
    >
      {value}
    </span>
  );
}
