import type { StationLine } from "@/components/common/StationTag";

export interface OnboardingSaveRequest {
  session_id: string;
  deposit_budget?: number;
  monthly_budget?: number;
  residence_period_months?: number;
  target_station_id?: string;
  target_station_name?: string;
  max_commute_minutes?: number | null;
}

export interface OnboardingUpdateRequest {
  deposit_budget?: number;
  monthly_budget?: number;
  residence_period_months?: number;
  target_station_id?: string;
  target_station_name?: string;
  max_commute_minutes?: number | null;
}

export interface OnboardingMutationResponse {
  session_id: string;
  message: string;
}

export interface OnboardingStation {
  station_id: string;
  station_name: string;
  lines: StationLine[];
}

export interface OnboardingDetailResponse {
  session_id: string;
  deposit_budget?: number;
  monthly_budget?: number;
  residence_period_months?: number;
  target_station?: OnboardingStation;
  max_commute_minutes?: number | null;
  created_at: string;
  updated_at: string;
}

export interface StationSearchRequest {
  keyword: string;
  lat?: number;
  lng?: number;
}

export interface StationSearchResult extends OnboardingStation {
  distance_km?: number;
}

export interface StationSearchResponse {
  keyword: string;
  stations: StationSearchResult[];
}
