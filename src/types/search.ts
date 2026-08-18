export type RegionSearchSort =
  | "relevance"
  | "distance"
  | "rent"
  | "target_station_distance";

export type TrendingRegionPeriod = "daily" | "weekly" | "monthly";

export interface RegionMatchedStation {
  station_id: string;
  station_name: string;
  lines: string[];
}

export interface RegionSearchItem {
  region_code: string;
  region_name: string;
  sigungu_code: string;
  sigungu_name: string;
  short_summary: string;
  center_lat: number;
  center_lng: number;
  average_monthly_rent: number;
  distance_km?: number;
  target_station_distance_km?: number;
  target_station_commute_minutes?: number;
  matched_stations: RegionMatchedStation[];
}

export interface RegionSearchRequest {
  keyword: string;
  session_id?: string;
  lat?: number;
  lng?: number;
  sort?: RegionSearchSort;
  page?: number;
  size?: number;
}

export interface RegionSearchResponse {
  keyword: string;
  total_count: number;
  page: number;
  size: number;
  sort: RegionSearchSort;
  regions: RegionSearchItem[];
}

export interface RecentRegionKeyword {
  keyword: string;
  searched_at: string;
}

export interface RecentRegionKeywordsRequest {
  session_id: string;
  size?: number;
}

export interface RecentRegionKeywordsResponse {
  recent_keywords: RecentRegionKeyword[];
}

export interface SaveRecentRegionKeywordRequest {
  session_id: string;
  keyword: string;
}

export interface DeleteRecentRegionKeywordRequest {
  session_id: string;
  keyword?: string;
}

export interface RegionSearchClickRequest {
  session_id?: string;
  keyword?: string;
  region_code: string;
}

export interface SearchMessageResponse {
  message: string;
}

export interface TrendingRegionItem {
  rank: number;
  region_code: string;
  region_name: string;
  sigungu_code: string;
  sigungu_name: string | null;
  search_count: number;
  distance_km: number | null;
}

export interface TrendingRegionsRequest {
  period?: TrendingRegionPeriod;
  sido_code?: string;
  sigungu_code?: string;
  lat?: number;
  lng?: number;
  size?: number;
}

export interface TrendingRegionsResponse {
  period: TrendingRegionPeriod;
  size: number;
  regions: TrendingRegionItem[];
}
