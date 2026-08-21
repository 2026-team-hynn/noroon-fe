/**
 * @file recommendation.ts
 * @description 지역 추천 및 랭킹 기능 관련 타입 정의
 * @author 송은지
 */

/**
 * 카테고리별 점수 항목
 */
export type CategoryScoreKey = "traffic" | "convenience" | "safety" | "noise";

/**
 * 카테고리별 점수
 */
export interface CategoryScores {
  traffic: number;
  convenience: number;
  safety: number;
  noise: number;
}

/**
 * 추천 결과의 각 지역 정보
 */
export interface RecommendationRegion {
  id: string;
  regionCode: string;
  rank: number;
  regionName: string;
  districtName: string;
  categoryScores: CategoryScores;
  averageRent: string;
  destinationLabel: string;
  travelTime: string;
  eggScore: number;
  mapImageSrc?: string;
  mapImageAlt?: string;
}

/**
 * 추천 요약 정보
 */
export interface RecommendationSummary {
  title: string;
  description: string;
  highlights: string[];
  persona: {
    name: string;
    tagline: string;
    description: string;
    descriptionSentences?: string[];
    mobileDescriptionLines?: string[];
    imageAlt: string;
  };
}

/**
 * 추천 결과 응답
 */
export interface RecommendationResponse {
  request_id: string;
  regions: RecommendationRegion[];
  summary: RecommendationSummary;
  total_count: number;
  created_at: string;
}

/**
 * 추천 생성 요청
 */
export interface RecommendationCreateRequest {
  criteria?: {
    maxCommute?: number;
    maxRent?: number;
    priorities?: string[];
  };
  session_id?: string;
}

export type RecommendationPageStatus =
  | { state: "loading"; data: null; error: null }
  | { state: "success"; data: RecommendationResponse; error: null }
  | { state: "empty"; data: RecommendationResponse; error: null }
  | { state: "error"; data: null; error: Error };

/**
 * 랭킹 페이지 상태
 */
export type RankingPageState = "default" | "loading" | "error" | "empty";

/**
 * 랭킹 페이지 상태 관리
 */
export interface RankingPageStatus {
  state: RankingPageState;
  loading: boolean;
  error: Error | null;
  data: RecommendationResponse | null;
  query: string;
}

/**
 * 지역 유사도 정보
 */
export interface SimilarRegion {
  id: string;
  regionName: string;
  districtName: string;
  similarity: number;
}

/**
 * 지역 상세 분석
 */
export interface RegionAnalysis {
  region_code: string;
  region_name: string;
  categoryScores: CategoryScores;
  similarRegions: SimilarRegion[];
}
