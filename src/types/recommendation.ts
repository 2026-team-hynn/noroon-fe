/**
 * @file recommendation.ts
 * @description 지역 추천 및 랭킹 기능 관련 타입 정의
 * @author 송은지
 */

import type { ContractType, HousingCost } from "@/src/types/housing";
import type { OnboardingStation } from "@/src/types/onboarding";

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
  housingCost: string;
  housingCostLabel: string;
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
  contractType: ContractType;
  targetStation: OnboardingStation | null;
  expiresAt: string | null;
  regions: RecommendationRegion[];
  summary: RecommendationSummary;
  total_count: number;
  created_at: string;
}

/**
 * 추천 생성 요청
 */
export interface RecommendationCreateRequest {
  priority_categories: CategoryScoreKey[];
  session_id: string;
}

export interface RecommendationApiRegion {
  rank: number;
  region_code: string;
  region_name: string;
  sigungu_name: string;
  matching_score?: number;
  housing_cost: HousingCost;
  commute_minutes: number | null;
  category_scores?: Partial<CategoryScores>;
  summary: string;
}

export interface RecommendationApiResponse {
  request_id: string;
  contract_type: ContractType;
  target_station?: OnboardingStation | null;
  expires_at?: string | null;
  session_id?: string;
  persona_type?: string;
  persona_title?: string;
  persona_animal?: string;
  persona_description: string;
  priority_categories?: string[];
  recommendations: RecommendationApiRegion[];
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
