/**
 * @file recommendation.ts
 * @description 지역 추천 및 랭킹 API 함수
 * @author 송은지
 */

import type {
  CategoryScoreKey,
  RecommendationApiResponse,
  RecommendationCreateRequest,
  RecommendationRegion,
  RecommendationResponse,
} from "@/src/types/recommendation";
import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import { formatHousingCost, getHousingCostLabel } from "@/src/lib/housing";
import {
  createMockHousingCost,
  resolveSessionContractType,
} from "@/src/lib/mockHousing";
import type { ContractType } from "@/src/types/housing";
import { MOCK_RANKING_REGIONS, MOCK_RECOMMENDATION_SUMMARY } from "./mockData";

const MOCK_RECOMMENDATION_REGION_COUNT = 3;

/**
 * 추천 결과 조회
 *
 * @param requestId - 추천 요청 ID
 * @returns 추천 결과
 * @note API 연동 시 실제 fetch로 변경
 */
export async function getRecommendation(
  requestId: string,
): Promise<RecommendationResponse> {
  if (hasApiBaseUrl()) {
    const response = await apiFetch<RecommendationApiResponse>(
      `/recommendations/${requestId}`,
      { cache: "no-store" },
    );

    return adaptRecommendationResponse(response);
  }

  const contractType: ContractType = requestId.startsWith("rec_jeonse_")
    ? "jeonse"
    : "monthly";
  const regions = MOCK_RANKING_REGIONS.slice(
    0,
    MOCK_RECOMMENDATION_REGION_COUNT,
  ).map((region) => adaptMockRecommendationRegion(region, contractType));

  return {
    request_id: requestId,
    contractType,
    targetStation: null,
    expiresAt: null,
    regions,
    summary: MOCK_RECOMMENDATION_SUMMARY,
    total_count: MOCK_RECOMMENDATION_REGION_COUNT,
    created_at: new Date().toISOString(),
  };
}

/**
 * 추천 생성
 *
 * @param request - 추천 생성 요청
 * @returns 생성된 추천 결과
 * @note API 연동 시 실제 fetch로 변경
 */
export async function createRecommendation(
  request: RecommendationCreateRequest,
): Promise<RecommendationResponse> {
  if (hasApiBaseUrl()) {
    const response = await apiFetch<RecommendationApiResponse>(
      "/recommendations",
      {
        method: "POST",
        body: request,
      },
    );

    return adaptRecommendationResponse(response);
  }

  const priorityScoreOffset = request.priority_categories.reduce(
    (scoreOffset, category, index) =>
      scoreOffset + getMockPriorityScoreOffset(category, index),
    0,
  );
  const contractType = resolveSessionContractType(request.session_id);
  const filteredRegions = MOCK_RANKING_REGIONS.slice(
    0,
    MOCK_RECOMMENDATION_REGION_COUNT,
  ).map((region, index) => ({
    ...adaptMockRecommendationRegion(region, contractType),
    eggScore: Math.min(100, region.eggScore + priorityScoreOffset - index),
  }));

  return {
    request_id: `rec_${contractType}_${Date.now()}`,
    contractType,
    targetStation: null,
    expiresAt: null,
    regions: filteredRegions,
    summary: MOCK_RECOMMENDATION_SUMMARY,
    total_count: filteredRegions.length,
    created_at: new Date().toISOString(),
  };
}

/** 개발용 추천 카드만 세션의 계약 유형에 맞춰 표시합니다. */
function adaptMockRecommendationRegion(
  region: RecommendationRegion,
  contractType: ContractType,
): RecommendationRegion {
  const monthlyValue = Number(region.housingCost.replace(/[^\d.]/g, ""));
  const housingCost = createMockHousingCost(
    Number.isFinite(monthlyValue) ? monthlyValue : null,
    contractType,
  );

  return {
    ...region,
    housingCost: formatHousingCost(housingCost, "데이터 없음"),
    housingCostLabel: getHousingCostLabel(contractType),
  };
}

/**
 * @function adaptRecommendationResponse
 *
 * @param {RecommendationApiResponse} response - 백엔드 추천 생성/조회 응답입니다.
 * @returns {RecommendationResponse} - 화면 컴포넌트에서 사용하는 추천 결과 데이터입니다.
 * @example adaptRecommendationResponse(response)
 * @note API 응답의 recommendations/persona 필드를 기존 UI 모델로 변환합니다.
 * @author 목소연
 */
function adaptRecommendationResponse(
  response: RecommendationApiResponse,
): RecommendationResponse {
  const personaTitle = response.persona_title ?? "";
  const personaAnimal =
    response.persona_animal ??
    response.persona_type?.replace(personaTitle, "").trim() ??
    "노른자";
  const personaDescription = response.persona_description;

  return {
    request_id: response.request_id,
    contractType: response.contract_type,
    targetStation: response.target_station ?? null,
    expiresAt: response.expires_at ?? null,
    regions: response.recommendations.map(adaptRecommendationRegion),
    summary: {
      description: personaDescription,
      highlights: response.priority_categories ?? [],
      persona: {
        description: personaDescription,
        descriptionSentences:
          splitRecommendationDescription(personaDescription),
        imageAlt: `${personaAnimal} 캐릭터`,
        mobileDescriptionLines:
          splitRecommendationDescription(personaDescription),
        name: personaAnimal,
        tagline: personaTitle,
      },
      title: "나만의 노른자 동네",
    },
    total_count: response.recommendations.length,
    created_at: new Date().toISOString(),
  };
}

/**
 * @function adaptRecommendationRegion
 *
 * @param {RecommendationApiResponse["recommendations"][number]} region - 백엔드 추천 지역입니다.
 * @returns {RecommendationRegion} - 추천 결과 카드에서 사용하는 지역 데이터입니다.
 * @example adaptRecommendationRegion(region)
 * @author 목소연
 */
function adaptRecommendationRegion(
  region: RecommendationApiResponse["recommendations"][number],
): RecommendationRegion {
  return {
    housingCost: formatHousingCost(region.housing_cost, "데이터 없음"),
    housingCostLabel: getHousingCostLabel(region.housing_cost.contract_type),
    categoryScores: {
      convenience: region.category_scores?.convenience ?? 0,
      noise: region.category_scores?.noise ?? 0,
      safety: region.category_scores?.safety ?? 0,
      traffic: region.category_scores?.traffic ?? 0,
    },
    destinationLabel: "설정한 역까지",
    districtName: region.sigungu_name,
    eggScore: Math.round(region.matching_score ?? 0),
    id: region.region_code,
    mapImageAlt: `${region.region_name} 추천 영역 지도`,
    rank: region.rank,
    regionCode: region.region_code,
    regionName: region.region_name,
    travelTime: formatRecommendationCommute(region.commute_minutes),
  };
}

/**
 * @function splitRecommendationDescription
 *
 * @param {string} description - 추천 페르소나 설명입니다.
 * @returns {string[]} - 문장 단위로 나눈 설명 목록입니다.
 * @example splitRecommendationDescription("문장입니다. 다음 문장입니다.")
 * @author 목소연
 */
function splitRecommendationDescription(description: string): string[] {
  return description
    .split(/(?<=\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
}

/**
 * @function formatRecommendationCommute
 *
 * @param {number | null} minutes - 통근 소요 시간입니다.
 * @returns {string} - 추천 카드 통근 시간 표기입니다.
 * @example formatRecommendationCommute(100)
 * @author 목소연
 */
function formatRecommendationCommute(minutes: number | null): string {
  if (typeof minutes !== "number" || !Number.isFinite(minutes)) {
    return "정보 없음";
  }

  if (minutes < 60) {
    return `${minutes}분`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes > 0
    ? `${hours}시간 ${remainingMinutes}분`
    : `${hours}시간`;
}

/**
 * @function getMockPriorityScoreOffset
 *
 * @param {CategoryScoreKey} category - 추천 우선순위 카테고리입니다.
 * @param {number} index - 우선순위 위치입니다.
 * @returns {number} - mock 추천 점수 보정값입니다.
 * @example getMockPriorityScoreOffset("traffic", 0)
 * @author 목소연
 */
function getMockPriorityScoreOffset(
  category: CategoryScoreKey,
  index: number,
): number {
  const scoreMap: Record<CategoryScoreKey, number> = {
    convenience: 2,
    noise: 1,
    safety: 2,
    traffic: 3,
  };

  return Math.max(0, scoreMap[category] - index);
}

/**
 * 지역 분석 조회
 *
 * @param regionCode - 지역 코드
 * @returns 지역 분석 정보
 * @note API 연동 시 실제 fetch로 변경
 */
export async function getRegionAnalysis(regionCode: string) {
  // TODO: API 연동
  // const response = await apiFetch(
  //   `/regions/${regionCode}/analysis`,
  //   { method: "GET" }
  // );
  // return response;

  const mockRegion = MOCK_RANKING_REGIONS.find((r) => r.id === regionCode);

  return {
    region_code: regionCode,
    region_name: mockRegion?.regionName ?? "지역명",
    categoryScores: mockRegion?.categoryScores ?? {
      traffic: 0,
      convenience: 0,
      safety: 0,
      noise: 0,
    },
    similarRegions: MOCK_RANKING_REGIONS.slice(0, 3).map((r) => ({
      id: r.id,
      regionName: r.regionName,
      districtName: r.districtName,
      similarity: Math.random() * 30 + 70,
    })),
  };
}

/**
 * 유사 지역 조회
 *
 * @param regionCode - 지역 코드
 * @returns 유사 지역 목록
 * @note API 연동 시 실제 fetch로 변경
 */
export async function getSimilarRegions(regionCode: string) {
  // TODO: API 연동
  // const response = await apiFetch(
  //   `/regions/${regionCode}/similar`,
  //   { method: "GET" }
  // );
  // return response;

  return {
    region_code: regionCode,
    similar_regions: MOCK_RANKING_REGIONS.slice(0, 5).map((r) => ({
      id: r.id,
      regionName: r.regionName,
      districtName: r.districtName,
      similarity: Math.random() * 30 + 70,
    })),
  };
}
