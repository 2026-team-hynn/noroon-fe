/**
 * @file comparison.ts
 * @description 지역 비교 API 함수
 * @author 송은지
 */

import type {
  ComparisonCreateRequest,
  ComparisonCreateResponse,
  ComparisonResponse,
} from "@/src/types/comparison";
import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import {
  createMockHousingCost,
  resolveSessionContractType,
} from "@/src/lib/mockHousing";
import type { ContractType } from "@/src/types/housing";
import {
  MOCK_COMPARISON_CATEGORIES,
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
  if (hasApiBaseUrl()) {
    return apiFetch<ComparisonResponse>(`/comparisons/${comparisonId}`, {
      cache: "no-store",
    });
  }

  const regionCodes = parseMockComparisonRegionCodes(comparisonId);
  const contractType: ContractType = comparisonId.startsWith("mock_jeonse_")
    ? "jeonse"
    : "monthly";
  const regions = getMockComparisonRegions(regionCodes).map((region) => ({
    ...region,
    housing_cost: createMockHousingCost(
      region.housing_cost.value,
      contractType,
    ),
  }));

  return {
    comparison_id: comparisonId,
    contract_type: contractType,
    target_station: null,
    expires_at: null,
    regions,
    category_top_regions: createMockCategoryTopRegions(regions),
    ai_summary: MOCK_COMPARISON_SUMMARY.join("\n"),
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
): Promise<ComparisonCreateResponse> {
  if (hasApiBaseUrl()) {
    return apiFetch<ComparisonCreateResponse>("/comparisons", {
      method: "POST",
      body: request,
    });
  }

  return {
    comparison_id: `mock_${resolveSessionContractType(request.session_id, request.contract_type)}_${request.region_codes.join(",")}`,
  };
}

function parseMockComparisonRegionCodes(comparisonId: string): string[] {
  if (!comparisonId.startsWith("mock_")) {
    return MOCK_COMPARISON_REGIONS.map((region) => region.region_code);
  }

  return comparisonId
    .replace(/^mock_(?:jeonse_|monthly_)?/, "")
    .split(",")
    .filter(Boolean);
}

function getMockComparisonRegions(
  regionCodes: string[],
): typeof MOCK_COMPARISON_REGIONS {
  if (regionCodes.length === 0) {
    return [];
  }

  const matchedRegions = regionCodes.map(
    (regionCode, index) =>
      MOCK_COMPARISON_REGIONS.find(
        (region) => region.region_code === regionCode,
      ) ?? createFallbackComparisonRegion(regionCode, index),
  );

  return matchedRegions.slice(0, 3);
}

function createFallbackComparisonRegion(
  regionCode: string,
  index: number,
): (typeof MOCK_COMPARISON_REGIONS)[number] {
  const fallbackRegion =
    MOCK_COMPARISON_REGIONS[index % MOCK_COMPARISON_REGIONS.length];
  const scoreOffset = index * 2;

  return {
    ...fallbackRegion,
    region_code: regionCode,
    score: Math.max(72, 82 - scoreOffset),
    housing_cost: {
      contract_type: "monthly",
      value: 56 + index * 3,
      unit: "만원/월",
    },
    commute_minutes: [52, 91, 23][index] ?? fallbackRegion.commute_minutes,
    scores: {
      traffic: Math.max(40, 76 - index * 5),
      convenience: Math.max(40, 84 - index * 4),
      safety: Math.max(40, 78 + index * 3),
      noise: Math.max(40, 72 + index * 4),
      population: Math.max(40, 68 + index * 2),
    },
  };
}

function createMockCategoryTopRegions(
  regions: typeof MOCK_COMPARISON_REGIONS,
): ComparisonResponse["category_top_regions"] {
  if (regions.length === 0) {
    return {};
  }

  return MOCK_COMPARISON_CATEGORIES.reduce<
    ComparisonResponse["category_top_regions"]
  >((topRegions, category) => {
    const bestRegion = regions.reduce<(typeof regions)[number] | undefined>(
      (best, region) => {
        if (!best) {
          return region;
        }

        const currentValue = region.scores[category.key] ?? 0;
        const bestValue = best.scores[category.key] ?? 0;

        return currentValue > bestValue ? region : best;
      },
      undefined,
    );

    return {
      ...topRegions,
      [category.key]: bestRegion?.region_name ?? category.winnerRegionName,
    };
  }, {});
}
