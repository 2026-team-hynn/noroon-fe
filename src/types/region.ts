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
  average_monthly_rent: number | null;
  commute_minutes: number | null;
  is_compared: boolean;
}

export interface RegionRentByHousingType {
  housing_type: "villa" | "officetel" | "apartment" | string;
  average_monthly_rent: number | null;
  seoul_average_monthly_rent: number | null;
}

export interface RegionRankPercentile {
  direction: "top" | "bottom";
  percent: number;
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
  average_monthly_rent: number | null;
  commute_minutes: number | null;
  scores: RegionCategoryScores;
}

export interface RegionSimilarRegions {
  score: RegionSimilarItem[];
  rent: RegionSimilarItem[];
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
  average_monthly_rent: number | null;
  commute: RegionCommute | null;
  summary: RegionSummary;
  scores: RegionScores;
  top_features: string[];
  rent_by_housing_type: RegionRentByHousingType[];
  nearby_stations: RegionNearbyStation[];
  similar_regions: RegionSimilarRegions;
}

export type RegionAnalysisCategory =
  | "traffic"
  | "convenience"
  | "safety"
  | "noise"
  | "population"
  | "housing";

export interface RegionAnalysisRequest {
  region_code: string;
  category: RegionAnalysisCategory;
}

export interface RegionAnalysisComparison {
  region_average: number;
  sigungu_average: number;
  sido_average: number;
}

export interface RegionAnalysisMetric {
  name: string;
  unit: string;
  value: number;
  percentile: RegionRankPercentile | null;
  tooltip_key: string;
  description: string;
}

export interface RegionAnalysisSummary {
  description: string;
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
  score: number;
  percentile?: RegionRankPercentile;
  comparison?: RegionAnalysisComparison;
  metrics?: RegionAnalysisMetric[];
  summary?: RegionAnalysisSummary;
  rent_by_housing_type?: RegionRentByHousingType[];
  demographics?: RegionDemographics;
}

export interface MapRegionsRequest {
  session_id?: string;
  sido_code?: string;
  sigungu_code?: string;
  bounds?: string;
  keyword?: string;
}

export interface MapRegionsResponse {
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
