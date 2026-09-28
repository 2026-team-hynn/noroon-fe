/**
 * @file comparison.ts
 * @description 비교 페이지 관련 상수
 * @author 송은지
 */

import type {
  ComparisonMetric,
  ComparisonRegion,
} from "@/src/types/comparison";

export const COMPARISON_METRICS: ComparisonMetric[] = [
  {
    key: "score",
    label: "노른 점수",
    suffix: "점",
    preferredValue: "higher",
  },
  {
    key: "commute_minutes",
    label: "기준 역까지 소요 시간",
    suffix: "분",
    preferredValue: "lower",
  },
  {
    key: "average_monthly_rent",
    label: "평균 월세",
    suffix: "만원",
    preferredValue: "lower",
  },
];

/**
 * 지역 비교 최대 개수
 */
export const MAX_COMPARISON_REGIONS = 3;

/**
 * 빈 슬롯 개수 (최대 비교 지역 수)
 */
export const EMPTY_SLOT_COUNT = 3;

export function getBestComparisonRegionIds(
  regions: ComparisonRegion[],
  metric: ComparisonMetric,
): string[] {
  const validRegions = regions.filter((region) =>
    Number.isFinite(region[metric.key]),
  );

  if (validRegions.length === 0) return [];

  const values = validRegions.map((region) => region[metric.key]);
  const bestValue =
    metric.preferredValue === "higher" ? Math.max(...values) : Math.min(...values);

  return validRegions
    .filter((region) => region[metric.key] === bestValue)
    .map((region) => region.region_code);
}
