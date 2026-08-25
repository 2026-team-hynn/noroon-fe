export type RankingCategory =
  | "housing"
  | "safety"
  | "traffic"
  | "convenience"
  | "noise"
  | "population"
  | "overall";

export type RankingSort =
  | "overall"
  | "rent"
  | "commute"
  | "current_location";

export interface RankingScores {
  traffic: number;
  convenience: number;
  safety: number;
  noise: number;
}

export interface RankingRegionItem {
  rank: number;
  region_code: string;
  region_name: string;
  sigungu_name: string;
  score: number;
  average_monthly_rent: number;
  commute_minutes: number | null;
  scores: RankingScores;
}

export interface RankingsRequest {
  category?: RankingCategory;
  sido_code?: string;
  sigungu_code?: string;
  subway_line?: string;
  sort?: RankingSort;
  session_id?: string;
  page?: number;
  size?: number;
}

export interface RankingsResponse {
  category: RankingCategory;
  page: number;
  size: number;
  total_count: number;
  rankings: RankingRegionItem[];
}
