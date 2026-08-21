/**
 * @file recommendation.ts
 * @description 지역 추천 및 랭킹 API 함수
 * @author 송은지
 */

import type {
  RecommendationCreateRequest,
  RecommendationResponse,
} from "@/src/types/recommendation";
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
  // TODO: API 연동
  // const response = await apiFetch<RecommendationResponse>(
  //   `/recommendations/${requestId}`,
  //   { method: "GET" }
  // );
  // return response;

  return {
    request_id: requestId,
    regions: MOCK_RANKING_REGIONS.slice(0, MOCK_RECOMMENDATION_REGION_COUNT),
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
  // TODO: API 연동
  // const response = await apiFetch<RecommendationResponse>(
  //   "/recommendations",
  //   { method: "POST", body: request },
  // );
  // return response;

  // Mock 데이터: 기준에 맞춰 필터링
  const filteredRegions = MOCK_RANKING_REGIONS.slice(
    0,
    MOCK_RECOMMENDATION_REGION_COUNT,
  );

  if (request.criteria) {
    // TODO: 실제 필터링 로직 구현
    // 예시: maxCommute, maxRent 기준으로 필터링
  }

  return {
    request_id: `rec_${Date.now()}`,
    regions: filteredRegions,
    summary: MOCK_RECOMMENDATION_SUMMARY,
    total_count: filteredRegions.length,
    created_at: new Date().toISOString(),
  };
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
