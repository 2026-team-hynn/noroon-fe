/**
 * @file comparison.ts
 * @description 지역 비교 API 함수
 * @author 송은지
 */

import type {
  ComparisonCreateRequest,
  ComparisonResponse,
} from "@/src/types/comparison";
import {
  MOCK_COMPARISON_CATEGORIES,
  MOCK_COMPARISON_METRICS,
  MOCK_COMPARISON_REGIONS,
  MOCK_COMPARISON_SUMMARY,
} from "./mockData";

/**
 * 비교 결과 조회
 *
 * @param comparisonId - 비교 ID
 * @returns 비교 결과
 * @note API 연동 시 실제 fetch로 변경
 */
export async function getComparison(
  comparisonId: string,
): Promise<ComparisonResponse> {
  // TODO: API 연동
  // const response = await apiFetch<ComparisonResponse>(
  //   `/comparisons/${comparisonId}`,
  //   { method: "GET" }
  // );
  // return response;

  const requestedCount = Number(comparisonId.match(/_(\d)$/)?.[1] ?? 3);
  const regions =
    requestedCount === 2
      ? [MOCK_COMPARISON_REGIONS[0], MOCK_COMPARISON_REGIONS[2]]
      : MOCK_COMPARISON_REGIONS.slice(0, requestedCount);
  const visibleRegionIds = new Set(regions.map((region) => region.id));
  const categories = MOCK_COMPARISON_CATEGORIES.map((category) => ({
    ...category,
    winnerRegionId:
      requestedCount === 2 && category.key === "traffic"
        ? "itaewon"
        : visibleRegionIds.has(category.winnerRegionId)
          ? category.winnerRegionId
          : (regions[0]?.id ?? ""),
  }));
  const metrics = MOCK_COMPARISON_METRICS.map((metric) => ({
    ...metric,
    bestRegionId:
      metric.bestRegionId && visibleRegionIds.has(metric.bestRegionId)
        ? metric.bestRegionId
        : undefined,
  }));

  return {
    comparison_id: comparisonId,
    regions,
    metrics,
    categories,
    summary: [
      `${requestedCount === 2 ? "두" : "세"} 지역 모두 교통 접근성이 매우 뛰어나요.`,
      ...MOCK_COMPARISON_SUMMARY.slice(1),
    ],
    created_at: new Date().toISOString(),
  };
}

/**
 * 비교 생성
 *
 * @param request - 비교 생성 요청
 * @returns 생성된 비교 결과
 * @note API 연동 시 실제 fetch로 변경
 */
export async function createComparison(
  request: ComparisonCreateRequest,
): Promise<ComparisonResponse> {
  // TODO: API 연동
  // const response = await apiFetch<ComparisonResponse>(
  //   "/comparisons",
  //   { method: "POST", body: request },
  // );
  // return response;

  // Mock 데이터: 요청한 region_ids에 맞춰 반환
  const regions = MOCK_COMPARISON_REGIONS.filter((r) =>
    request.region_ids.includes(r.id),
  );

  return {
    comparison_id: `comp_${Date.now()}`,
    regions: regions.length > 0 ? regions : MOCK_COMPARISON_REGIONS.slice(0, 1),
    metrics: [...MOCK_COMPARISON_METRICS],
    categories: [...MOCK_COMPARISON_CATEGORIES],
    summary: [...MOCK_COMPARISON_SUMMARY],
    created_at: new Date().toISOString(),
  };
}
