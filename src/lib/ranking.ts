/**
 * @file ranking.ts
 * @description 랭킹 페이지 관련 상수
 * @author 송은지
 */

import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import { createMockHousingCost, resolveSessionContractType } from "@/src/lib/mockHousing";
import type {
  RankingRegionItem,
  RankingsRequest,
  RankingsResponse,
} from "@/src/types/ranking";

/**
 * 랭킹 지도상의 칩 위치 정보
 */
export const MAP_CHIPS = [
  { label: "쌍문 3동", className: "left-[35%] top-[15%]" },
  { label: "창 2동", className: "right-[7%] top-[45%]" },
  { label: "번 1동", className: "left-[36%] top-[72%]" },
] as const;

/**
 * 랭킹 지도 이미지 경로
 */
export const RANKING_MAP_IMAGE_PATH = "/images/ranking-map.png";

/**
 * 랭킹 지도 이미지 대체 텍스트
 */
export const RANKING_MAP_ALT = "서울 강북구 수유동 일대 지도";

/**
 * 랭킹 페이지 제목
 */
export const RANKING_PAGE_TITLE = "서울 노른자 랭킹";

/**
 * 검색 placeholder
 */
export const RANKING_SEARCH_PLACEHOLDER = "지역구, 지하철 호선";

/**
 * 검색 aria-label
 */
export const RANKING_SEARCH_ARIA_LABEL = "지역구 또는 지하철 호선 검색";

/**
 * 검색 실패 메시지
 */
export const RANKING_SEARCH_ERROR_MESSAGE =
  "잘못된 범위를 검색했어요.\n지하철 호선이나 지역구를 검색해주세요.";

/**
 * 기본값 destinationLabel
 */
export const DEFAULT_DESTINATION_LABEL = "수유역까지";

/**
 * 기본값 travelTime
 */
export const DEFAULT_TRAVEL_TIME = "1시간 40분";

/**
 * 기본값 averageRent
 */
export const DEFAULT_AVERAGE_RENT = "56만 원";

const MOCK_RANKING_REGIONS: RankingRegionItem[] = [
  {
    rank: 1,
    region_code: "1174010700",
    region_name: "암사동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    score: 82,
    housing_cost: { contract_type: "monthly", value: 56, unit: "만원/월" },
    commute_minutes: 100,
    matched_subway_lines: ["5"],
    scores: { traffic: 43, convenience: 58, safety: 58, noise: 82 },
  },
  {
    rank: 2,
    region_code: "1130510300",
    region_name: "수유동",
    sigungu_code: "11305",
    sigungu_name: "강북구",
    score: 80,
    housing_cost: { contract_type: "monthly", value: 52, unit: "만원/월" },
    commute_minutes: 98,
    matched_subway_lines: ["4"],
    scores: { traffic: 41, convenience: 56, safety: 54, noise: 80 },
  },
  {
    rank: 3,
    region_code: "1121510700",
    region_name: "화양동",
    sigungu_code: "11215",
    sigungu_name: "광진구",
    score: 78,
    housing_cost: { contract_type: "monthly", value: 68, unit: "만원/월" },
    commute_minutes: 72,
    matched_subway_lines: ["2", "7", "신분당", "우이신설"],
    scores: { traffic: 61, convenience: 64, safety: 52, noise: 78 },
  },
];

/**
 * @function getRankings
 *
 * @param {RankingsRequest} request - 랭킹 조회 조건입니다.
 * @returns {Promise<RankingsResponse>} - 랭킹 목록 응답입니다.
 * @example await getRankings({ category: "overall", page: 1, size: 20 })
 * @note 명세서의 GET /rankings를 호출하고, API base가 없을 때만 mock을 사용합니다.
 * @author 목소연
 */
export async function getRankings(
  request: RankingsRequest = {},
): Promise<RankingsResponse> {
  if (!hasApiBaseUrl()) {
    const contractType = resolveSessionContractType(request.session_id, request.contract_type);
    const rankings = filterMockRankingRegions(
      MOCK_RANKING_REGIONS,
      request.keyword,
      request.subway_line,
    ).map((region, index) => ({
      ...region,
      housing_cost: createMockHousingCost(region.housing_cost.value, contractType),
      rank: index + 1,
    }));

    return {
      category: request.category ?? "overall",
      contract_type: contractType,
      keyword: request.keyword,
      page: request.page ?? 1,
      rankings,
      size: request.size ?? rankings.length,
      total_count: rankings.length,
    };
  }

  return apiFetch<RankingsResponse>(`/rankings?${createQueryString(request)}`);
}

/**
 * @function filterMockRankingRegions
 *
 * @param {RankingRegionItem[]} regions - mock 랭킹 지역 목록입니다.
 * @param {string | undefined} keyword - 검색창 입력값입니다.
 * @param {string | undefined} subwayLine - 명시적으로 전달된 지하철 호선 필터입니다.
 * @returns {RankingRegionItem[]} - 지역구명 또는 지하철 호선 검색어로 필터링된 mock 랭킹입니다.
 * @example filterMockRankingRegions(regions, "2호선")
 * @note 실제 API의 keyword 필터링 결과를 로컬 mock에서도 확인하기 위한 헬퍼입니다.
 * @author 목소연
 */
function filterMockRankingRegions(
  regions: RankingRegionItem[],
  keyword?: string,
  subwayLine?: string,
): RankingRegionItem[] {
  const normalizedKeyword = normalizeRankingFilterKeyword(keyword);
  const normalizedSubwayLine = normalizeRankingFilterKeyword(subwayLine);

  if (!normalizedKeyword && !normalizedSubwayLine) {
    return regions;
  }

  return regions.filter((region) => {
    const matchedSubwayLines = region.matched_subway_lines ?? [];
    const hasMatchedSubwayLine = matchedSubwayLines.some((line) => {
      const normalizedLine = normalizeRankingFilterKeyword(line);

      return (
        normalizedLine === normalizedKeyword ||
        normalizedLine === normalizedSubwayLine
      );
    });

    return (
      (!!normalizedKeyword &&
        (region.region_name.includes(normalizedKeyword) ||
          region.sigungu_name.includes(normalizedKeyword) ||
          region.sigungu_code?.includes(normalizedKeyword))) ||
      hasMatchedSubwayLine
    );
  });
}

/**
 * @function normalizeRankingFilterKeyword
 *
 * @param {string | undefined} value - 랭킹 검색어 또는 호선 값입니다.
 * @returns {string} - mock 필터 비교용으로 정규화한 문자열입니다.
 * @example normalizeRankingFilterKeyword("02호선")
 * @author 목소연
 */
function normalizeRankingFilterKeyword(value?: string): string {
  const normalizedValue = value?.trim().replace(/\s/g, "");

  if (!normalizedValue) {
    return "";
  }

  const numberLineMatch = normalizedValue.match(/^0?([1-9])호?선?$/);

  if (numberLineMatch) {
    return numberLineMatch[1];
  }

  return normalizedValue
    .replace("공항철도1호선", "공항철도")
    .replace("김포골드라인", "김포")
    .replace("수인분당선", "수인분당")
    .replace("신분당선", "신분당")
    .replace("신림선", "신림")
    .replace("우이신설선", "우이신설")
    .replace("에버라인선", "용인에버")
    .replace("에버라인", "용인에버")
    .replace("의정부선", "의정부")
    .replace("인천1호선", "인천1")
    .replace("인천2호선", "인천2");
}

/**
 * @function createQueryString
 *
 * @param {object} request - 쿼리스트링으로 변환할 요청 객체입니다.
 * @returns {string} - 빈 값을 제외한 URLSearchParams 문자열입니다.
 * @example createQueryString({ category: "overall", page: 1 })
 * @author 목소연
 */
function createQueryString(request: object): string {
  return new URLSearchParams(
    Object.entries(request)
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([key, value]) => [key, String(value)]),
  ).toString();
}
