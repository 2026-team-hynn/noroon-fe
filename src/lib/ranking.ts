/**
 * @file ranking.ts
 * @description 랭킹 페이지 관련 상수
 * @author 송은지
 */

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
