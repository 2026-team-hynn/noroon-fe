import type { ContractType, HousingCostUnit } from "@/src/types/housing";

export interface OnboardingSaveRequest {
  session_id: string;
  contract_type: ContractType;
  housing_budget: number | null;
  target_station_id?: string | null;
  target_station_name?: string | null;
  max_commute_minutes?: number | null;
}

export interface OnboardingUpdateRequest {
  contract_type?: ContractType;
  housing_budget?: number | null;
  target_station_id?: string | null;
  target_station_name?: string | null;
  max_commute_minutes?: number | null;
}

export interface OnboardingMutationResponse {
  session_id: string;
  message: string;
}

export interface OnboardingStation {
  station_id: string;
  station_name: string;
  lines: string[];
}

export interface OnboardingDetailResponse {
  session_id: string;
  contract_type: ContractType;
  housing_budget: number | null;
  housing_budget_unit: HousingCostUnit;
  target_station?: OnboardingStation | null;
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
  distance_km?: number | null;
}

export interface StationSearchResponse {
  keyword: string;
  stations: StationSearchResult[];
}
