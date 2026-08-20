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
  average_monthly_rent: number;
  commute_minutes: number | null;
  is_compared: boolean;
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
