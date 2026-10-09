import type {
  ContractType,
  HousingCost,
  HousingCostByHousingType,
} from "@/src/types/housing";

export type RegionCoordinate = [lng: number, lat: number];
export type RegionPolygonCoordinates = RegionCoordinate[][];
export type RegionMultiPolygonCoordinates = RegionCoordinate[][][];

export type RegionGeometry =
  | {
      type: "Polygon";
      coordinates: RegionPolygonCoordinates;
    }
  | {
      type: "MultiPolygon";
      coordinates: RegionMultiPolygonCoordinates;
    };

export interface MapRegion {
  region_code: string;
  region_name: string;
  sigungu_code: string;
  sigungu_name: string;
  center_lat: number;
  center_lng: number;
  score: number;
  housing_cost: HousingCost;
  commute_minutes: number | null;
  is_compared: boolean;
}

export interface RegionRankPercentile {
  top_percent: number;
  percentile_label: "top" | "bottom";
  display_percent: number;
}

export interface RegionCommute {
  target_station_id: string;
  target_station_name: string;
  minutes: number | null;
}

export interface RegionSummary {
  short_summary: string;
  summary_text: string;
}

export interface RegionScores {
  noise: number;
  safety: number;
  convenience: number;
  traffic: number;
  base_score: number;
  housing?: number;
  education?: number;
}

export interface RegionCategoryScores {
  traffic: number;
  convenience: number;
  safety: number;
  noise: number;
}

export interface RegionNearbyStation {
  station_id: string;
  station_name: string;
  lines: string[];
  distance_km: number;
}

export interface RegionSimilarItem {
  region_code: string;
  region_name: string;
  sigungu_name: string;
  score: number;
  housing_cost: HousingCost;
  commute_minutes: number | null;
  scores: RegionCategoryScores;
}

export interface RegionSimilarRegions {
  score: RegionSimilarItem[];
  housing_cost: RegionSimilarItem[];
  traffic: RegionSimilarItem[];
}

export interface RegionDetailResponse {
  region_code: string;
  region_name: string;
  sido_code: string;
  sido_name: string;
  sigungu_code: string;
  sigungu_name: string;
  center_lat: number;
  center_lng: number;
  data_version: string;
  score: number;
  rank_percentile: RegionRankPercentile | null;
  housing_cost: HousingCost;
  commute: RegionCommute | null;
  summary: RegionSummary;
  scores: RegionScores;
  top_features: string[];
  housing_cost_by_housing_type: HousingCostByHousingType[];
  nearby_stations: RegionNearbyStation[];
  similar_regions: RegionSimilarRegions;
}

export type RegionAnalysisCategory =
  | "traffic"
  | "convenience"
  | "safety"
  | "noise"
  | "demographics"
  | "housing";

export interface RegionAnalysisRequest {
  region_code: string;
  category: RegionAnalysisCategory;
  session_id?: string;
  contract_type?: ContractType;
}

export interface RegionAnalysisComparison {
  region_average: number | null;
  sigungu_average: number | null;
  sido_average: number | null;
}

export interface RegionAnalysisMetric {
  metric_key: string;
  display_name: string;
  unit: string;
  display_value: number | null;
  top_percent: number | null;
  percentile_label: "top" | "bottom" | null;
  display_percent: number | null;
}

export interface RegionAnalysisSummary {
  description: string | null;
  mentioned_metrics: string[];
}

export interface RegionAgeGroup {
  label: string;
  ratio: number;
}

export interface RegionDemographics {
  age_groups: RegionAgeGroup[];
  foreign_resident_ratio: number;
  single_household_ratio: number;
}

export interface RegionAnalysisResponse {
  region_code: string;
  region_name: string;
  sido_code: string;
  sido_name: string;
  sigungu_code: string;
  sigungu_name: string;
  category: RegionAnalysisCategory;
  data_version: string;
  score: number | null;
  percentile?: RegionRankPercentile | null;
  comparison?: RegionAnalysisComparison | null;
  metrics?: RegionAnalysisMetric[];
  summary?: RegionAnalysisSummary;
  housing_cost?: HousingCost | null;
  housing_cost_by_housing_type?: HousingCostByHousingType[];
  demographics?: RegionDemographics | null;
}

export interface MapRegionsRequest {
  session_id?: string;
  sido_code?: string;
  sigungu_code?: string;
  bounds?: string;
  keyword?: string;
  contract_type?: ContractType;
}

export interface MapRegionsResponse {
  contract_type: ContractType;
  regions: MapRegion[];
}

export interface MapBoundary {
  region_code: string;
  region_name: string;
  sigungu_code: string;
  sigungu_name?: string;
  center_lat?: number;
  center_lng?: number;
  score?: number;
  geometry: RegionGeometry;
}

export interface MapBoundariesRequest {
  sigungu_code?: string;
  region_codes?: string;
  include_score?: boolean;
}

export interface MapBoundariesResponse {
  boundaries: MapBoundary[];
}

export interface MapSigunguBoundaryProperties {
  sigungu_code: string;
  sigungu_name: string;
  sido_code: string;
  sido_name: string;
  center_lat: number;
  center_lng: number;
}

export interface MapSigunguBoundaryFeature {
  type: "Feature";
  properties: MapSigunguBoundaryProperties;
  geometry: RegionGeometry;
}

export interface MapSigunguBoundariesRequest {
  sido_code?: string;
  bounds?: string;
  simplify?: boolean;
}

export interface MapSigunguBoundariesResponse {
  type: "FeatureCollection";
  features: MapSigunguBoundaryFeature[];
}

export interface MapRegionBoundaryRequest {
  region_code: string;
  include_score?: boolean;
}

export interface RegionListItem {
  region_code: string;
  region_name: string;
  sigungu_code: string;
  sigungu_name: string;
  admin_code: number;
  admin_name: string;
  center_lat: number;
  center_lng: number;
}

export interface RegionListRequest {
  sido_code?: string;
  sigungu_code?: string;
  keyword?: string;
}

export interface RegionListResponse {
  regions: RegionListItem[];
}

export interface MapRegionFeature extends MapRegion {
  geometry: RegionGeometry;
}
