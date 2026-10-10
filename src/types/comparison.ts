/**
 * @file comparison.ts
 * @description 지역 비교 기능 관련 타입 정의
 * @author 송은지
 */

import type {
  ContractType,
  HousingCost,
  HousingCostByHousingType,
} from "@/src/types/housing";
import type { OnboardingStation } from "@/src/types/onboarding";

/**
 * 비교 지표 카테고리
 */
export type ComparisonMetricKey = "score" | "commute_minutes" | "housing_cost";

/**
 * 비교 세부 점수 카테고리
 */
export type ComparisonScoreKey =
  "housing" | "traffic" | "convenience" | "safety" | "noise" | "population";

/**
 * 비교 상위 지역 카테고리
 */
export type ComparisonTopCategoryKey =
  "traffic" | "convenience" | "safety" | "noise" | "population";

/**
 * 비교하는 각 지역의 정보
 */
export interface ComparisonRegion {
  region_code: string;
  region_name: string;
  sigungu_name: string;
  score: number;
  housing_cost: HousingCost;
  commute_minutes: number | null;
  scores: Partial<Record<ComparisonScoreKey, number>>;
  housing_cost_by_housing_type?: Array<
    Omit<HousingCostByHousingType, "seoul_average_value"> & {
      seoul_average_value?: number | null;
    }
  >;
}

/**
 * 지표별 메타데이터
 */
export interface ComparisonMetric {
  key: ComparisonMetricKey;
  label: string;
  suffix: string;
  preferredValue: "higher" | "lower";
  bestRegionId?: string;
}

/**
 * 카테고리별 Top 1 지역
 */
export interface ComparisonCategory {
  key: ComparisonTopCategoryKey;
  label: string;
  winnerRegionName: string;
  description: string;
}

/**
 * 비교 결과 응답
 */
export interface ComparisonResponse {
  comparison_id: string;
  contract_type: ContractType;
  target_station: OnboardingStation | null;
  expires_at: string | null;
  regions: ComparisonRegion[];
  category_top_regions: Partial<
    Record<ComparisonTopCategoryKey, string | null>
  >;
  ai_summary: string | null;
}

/**
 * 비교 생성 응답
 */
export interface ComparisonCreateResponse {
  comparison_id: string;
  expires_at?: string | null;
}

/**
 * 비교 생성 요청
 */
export interface ComparisonCreateRequest {
  session_id?: string;
  contract_type?: ContractType;
  region_codes: string[];
}

/**
 * 비교 페이지 상태
 */
export type ComparisonPageStatus =
  | { state: "loading"; data: null; error: null }
  | { state: "success"; data: ComparisonResponse; error: null }
  | { state: "empty"; data: ComparisonResponse; error: null }
  | { state: "error"; data: null; error: Error };

/**
 * 비교 지역 개수
 */
export type CompareRegionCount = 0 | 1 | 2 | 3;
