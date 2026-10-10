import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import { createMockHousingCost, resolveSessionContractType } from "@/src/lib/mockHousing";
import type {
  DeleteRecentRegionKeywordRequest,
  RecentRegionKeywordsRequest,
  RecentRegionKeywordsResponse,
  RegionSearchClickRequest,
  RegionSearchItem,
  RegionSearchRequest,
  RegionSearchResponse,
  SaveRecentRegionKeywordRequest,
  SearchMessageResponse,
  TrendingRegionItem,
  TrendingRegionsRequest,
  TrendingRegionsResponse,
} from "@/src/types/search";

const MOCK_RECENT_KEYWORDS_STORAGE_KEY = "noroon:search:recent-keywords";
const DEFAULT_SEARCH_PAGE = 1;
const DEFAULT_SEARCH_SIZE = 20;
const DEFAULT_RECENT_SIZE = 10;
const DEFAULT_TRENDING_SIZE = 10;

const MOCK_RECENT_KEYWORDS = [
  "2호선",
  "강남",
  "서초구",
  "명일동",
  "문래동",
  "마포",
] as const;

const MOCK_SEARCH_REGIONS: RegionSearchItem[] = [
  {
    region_code: "1120011500",
    region_name: "성수동",
    sigungu_code: "11200",
    sigungu_name: "성동구",
    short_summary: "업무지 접근성과 생활 편의가 균형 잡힌 지역",
    center_lat: 37.5446,
    center_lng: 127.0557,
    housing_cost: { contract_type: "monthly", value: 82, unit: "만원/월" },
    distance_km: 4.1,
    target_station_distance_km: 3.2,
    target_station_commute_minutes: 18,
    matched_stations: [
      {
        station_id: "station_222",
        station_name: "성수역",
        lines: ["2"],
      },
    ],
  },
  {
    region_code: "1121510700",
    region_name: "화양동",
    sigungu_code: "11215",
    sigungu_name: "광진구",
    short_summary: "2호선과 대학가 생활 인프라를 함께 누리는 지역",
    center_lat: 37.5468,
    center_lng: 127.0718,
    housing_cost: { contract_type: "monthly", value: 68, unit: "만원/월" },
    distance_km: 6.2,
    target_station_distance_km: 4.3,
    target_station_commute_minutes: 24,
    matched_stations: [
      {
        station_id: "station_212",
        station_name: "건대입구역",
        lines: ["2", "7"],
      },
    ],
  },
  {
    region_code: "1171010100",
    region_name: "잠실동",
    sigungu_code: "11710",
    sigungu_name: "송파구",
    short_summary: "대형 상권과 환승 접근성이 좋은 지역",
    center_lat: 37.5112,
    center_lng: 127.0831,
    housing_cost: { contract_type: "monthly", value: 92, unit: "만원/월" },
    distance_km: 9.8,
    target_station_distance_km: 1.1,
    target_station_commute_minutes: 12,
    matched_stations: [
      {
        station_id: "station_216",
        station_name: "잠실역",
        lines: ["2", "8"],
      },
    ],
  },
  {
    region_code: "1156012100",
    region_name: "문래동",
    sigungu_code: "11560",
    sigungu_name: "영등포구",
    short_summary: "도심 접근성과 골목 상권을 함께 갖춘 지역",
    center_lat: 37.5171,
    center_lng: 126.899,
    housing_cost: { contract_type: "monthly", value: 70, unit: "만원/월" },
    distance_km: 8.4,
    target_station_distance_km: 5.1,
    target_station_commute_minutes: 31,
    matched_stations: [
      {
        station_id: "station_235",
        station_name: "문래역",
        lines: ["2"],
      },
    ],
  },
  {
    region_code: "1144012000",
    region_name: "서교동",
    sigungu_code: "11440",
    sigungu_name: "마포구",
    short_summary: "문화생활과 교통 선택지가 풍부한 지역",
    center_lat: 37.5551,
    center_lng: 126.9238,
    housing_cost: { contract_type: "monthly", value: 88, unit: "만원/월" },
    distance_km: 7.7,
    target_station_distance_km: 2.9,
    target_station_commute_minutes: 22,
    matched_stations: [
      {
        station_id: "station_239",
        station_name: "홍대입구역",
        lines: ["2", "경의중앙", "공항철도"],
      },
    ],
  },
];

const MOCK_TRENDING_REGIONS: TrendingRegionItem[] = [
  {
    rank: 1,
    region_code: "1174010100",
    region_name: "명일동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    search_count: 128,
    distance_km: 5.2,
  },
  {
    rank: 2,
    region_code: "1174010900",
    region_name: "천호동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    search_count: 96,
    distance_km: 4.2,
  },
  {
    rank: 3,
    region_code: "1120011500",
    region_name: "성수동",
    sigungu_code: "11200",
    sigungu_name: "성동구",
    search_count: 82,
    distance_km: 4.1,
  },
  {
    rank: 4,
    region_code: "1130510300",
    region_name: "수유동",
    sigungu_code: "11305",
    sigungu_name: "강북구",
    search_count: 76,
    distance_km: 9.4,
  },
  {
    rank: 5,
    region_code: "1144012400",
    region_name: "연희동",
    sigungu_code: "11440",
    sigungu_name: "마포구",
    search_count: 71,
    distance_km: 8.1,
  },
  {
    rank: 6,
    region_code: "1121510700",
    region_name: "화양동",
    sigungu_code: "11215",
    sigungu_name: "광진구",
    search_count: 68,
    distance_km: 6.2,
  },
  {
    rank: 7,
    region_code: "1174010200",
    region_name: "고덕동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    search_count: 64,
    distance_km: 6.4,
  },
  {
    rank: 8,
    region_code: "1129013400",
    region_name: "길음동",
    sigungu_code: "11290",
    sigungu_name: "강북구",
    search_count: 59,
    distance_km: 7.2,
  },
  {
    rank: 9,
    region_code: "1120010200",
    region_name: "왕십리동",
    sigungu_code: "11200",
    sigungu_name: "성동구",
    search_count: 54,
    distance_km: 3.8,
  },
  {
    rank: 10,
    region_code: "1165010800",
    region_name: "서초동",
    sigungu_code: "11650",
    sigungu_name: "서초구",
    search_count: 51,
    distance_km: 7.6,
  },
];

/**
 * @function searchRegions
 *
 * @param {RegionSearchRequest} request - 지역 검색 조건입니다.
 * @returns {Promise<RegionSearchResponse>} - 지역 검색 결과입니다.
 * @example await searchRegions({ keyword: "2호선", sort: "distance" })
 * @note API base URL이 없을 때는 Figma 확인용 mock 데이터를 반환합니다.
 * @author 목소연
 */
export async function searchRegions(
  request: RegionSearchRequest,
): Promise<RegionSearchResponse> {
  if (!hasApiBaseUrl()) {
    return createMockRegionSearchResponse(request);
  }

  return apiFetch<RegionSearchResponse>(
    `/search/regions?${createQueryString(request)}`,
  );
}

/**
 * @function getRecentRegionKeywords
 *
 * @param {RecentRegionKeywordsRequest} request - 최근 검색어 조회 조건입니다.
 * @returns {Promise<RecentRegionKeywordsResponse>} - 최근 검색어 목록입니다.
 * @example await getRecentRegionKeywords({ session_id: sessionId, size: 10 })
 * @note API base URL이 없을 때는 sessionStorage의 demo 데이터를 반환합니다.
 * @author 목소연
 */
export async function getRecentRegionKeywords(
  request: RecentRegionKeywordsRequest,
): Promise<RecentRegionKeywordsResponse> {
  if (!hasApiBaseUrl()) {
    return {
      recent_keywords: getMockRecentKeywords(request.size),
    };
  }

  return apiFetch<RecentRegionKeywordsResponse>(
    `/search/regions/recent?${createQueryString(request)}`,
  );
}

/**
 * @function saveRecentRegionKeyword
 *
 * @param {SaveRecentRegionKeywordRequest} request - 저장할 최근 검색어입니다.
 * @returns {Promise<SearchMessageResponse>} - 최근 검색어 저장 결과입니다.
 * @example await saveRecentRegionKeyword({ session_id: sessionId, keyword: "수유" })
 * @note API base URL이 없을 때도 demo 최근 검색어에 반영합니다.
 * @author 목소연
 */
export async function saveRecentRegionKeyword(
  request: SaveRecentRegionKeywordRequest,
): Promise<SearchMessageResponse> {
  if (!hasApiBaseUrl()) {
    saveMockRecentKeyword(request.keyword);

    return {
      message: "최근 검색어가 저장되었습니다.",
    };
  }

  return apiFetch<SearchMessageResponse>("/search/regions/recent", {
    method: "POST",
    body: request,
  });
}

/**
 * @function deleteRecentRegionKeyword
 *
 * @param {DeleteRecentRegionKeywordRequest} request - 삭제할 최근 검색어 조건입니다.
 * @returns {Promise<SearchMessageResponse>} - 최근 검색어 삭제 결과입니다.
 * @example await deleteRecentRegionKeyword({ session_id: sessionId, keyword: "수유" })
 * @note keyword가 없으면 mock 최근 검색어 전체를 삭제합니다.
 * @author 목소연
 */
export async function deleteRecentRegionKeyword(
  request: DeleteRecentRegionKeywordRequest,
): Promise<SearchMessageResponse> {
  if (!hasApiBaseUrl()) {
    deleteMockRecentKeyword(request.keyword);

    return {
      message: "최근 검색어가 삭제되었습니다.",
    };
  }

  return apiFetch<SearchMessageResponse>("/search/regions/recent", {
    method: "DELETE",
    body: request,
  });
}

/**
 * @function saveRegionSearchClick
 *
 * @param {RegionSearchClickRequest} request - 클릭 로그 저장 조건입니다.
 * @returns {Promise<SearchMessageResponse>} - 클릭 로그 저장 결과입니다.
 * @example await saveRegionSearchClick({ keyword: "2호선", region_code: "1174010700" })
 * @note 현재 demo 단계에서는 성공 응답만 반환합니다.
 * @author 목소연
 */
export async function saveRegionSearchClick(
  request: RegionSearchClickRequest,
): Promise<SearchMessageResponse> {
  if (!hasApiBaseUrl()) {
    return {
      message: `${request.region_code} 지역 검색 클릭 로그가 저장되었습니다.`,
    };
  }

  return apiFetch<SearchMessageResponse>("/search/regions/clicks", {
    method: "POST",
    body: request,
  });
}

/**
 * @function getTrendingRegions
 *
 * @param {TrendingRegionsRequest} request - 요즘 뜨는 동네 조회 조건입니다.
 * @returns {Promise<TrendingRegionsResponse>} - 요즘 뜨는 동네 목록입니다.
 * @example await getTrendingRegions({ period: "weekly", size: 10 })
 * @note API base URL이 없을 때는 Figma 확인용 mock 데이터를 반환합니다.
 * @author 목소연
 */
export async function getTrendingRegions(
  request: TrendingRegionsRequest = {},
): Promise<TrendingRegionsResponse> {
  if (!hasApiBaseUrl()) {
    const size = request.size ?? DEFAULT_TRENDING_SIZE;

    return {
      period: request.period ?? "weekly",
      size,
      regions: MOCK_TRENDING_REGIONS.slice(0, size),
    };
  }

  return apiFetch<TrendingRegionsResponse>(
    `/regions/trending?${createQueryString(request)}`,
  );
}

/**
 * @function createQueryString
 *
 * @param {Record<string, string | number | undefined>} request - query parameter 객체입니다.
 * @returns {string} - URLSearchParams로 직렬화한 query string입니다.
 * @example createQueryString({ keyword: "수유", page: 1 })
 * @note undefined 값은 query에서 제외합니다.
 * @author 목소연
 */
function createQueryString(request: object): string {
  const queryParams = new URLSearchParams();

  Object.entries(request).forEach(([key, value]) => {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      queryParams.set(key, String(value));
    }
  });

  return queryParams.toString();
}

/**
 * @function createMockRegionSearchResponse
 *
 * @param {RegionSearchRequest} request - mock 검색 조건입니다.
 * @returns {RegionSearchResponse} - 검색어에 맞춰 필터링한 mock 지역 검색 결과입니다.
 * @example createMockRegionSearchResponse({ keyword: "2호선" })
 * @note 호선, 지역명, 시군구명, 매칭 역 이름을 기준으로 demo 필터링합니다.
 * @author 목소연
 */
function createMockRegionSearchResponse(
  request: RegionSearchRequest,
): RegionSearchResponse {
  const contractType = resolveSessionContractType(request.session_id, request.contract_type);
  const keyword = request.keyword.trim();
  const page = request.page ?? DEFAULT_SEARCH_PAGE;
  const size = request.size ?? DEFAULT_SEARCH_SIZE;
  const sort = request.sort ?? "distance";
  const filteredRegions = keyword
    ? MOCK_SEARCH_REGIONS.filter((region) =>
        matchesRegionKeyword(region, keyword),
      )
    : [];
  const sortedRegions = sortMockRegions(filteredRegions, sort);

  return {
    keyword,
    contract_type: contractType,
    total_count: sortedRegions.length,
    page,
    size,
    sort,
    regions: sortedRegions.slice((page - 1) * size, page * size).map((region) => ({
      ...region,
      housing_cost: createMockHousingCost(region.housing_cost.value, contractType),
    })),
  };
}

/**
 * @function matchesRegionKeyword
 *
 * @param {RegionSearchItem} region - 검색 대상 지역입니다.
 * @param {string} keyword - 사용자가 입력한 검색어입니다.
 * @returns {boolean} - 검색어와 지역 데이터 매칭 여부입니다.
 * @example matchesRegionKeyword(region, "2호선")
 * @note 디자인 확인용 mock 검색의 자동완성 필터로 사용합니다.
 * @author 목소연
 */
function matchesRegionKeyword(
  region: RegionSearchItem,
  keyword: string,
): boolean {
  const normalizedKeyword = keyword.replace(/\s/g, "");

  if (keyword.includes("호선")) {
    const line = keyword.replace("호선", "");

    return region.matched_stations.some((station) =>
      station.lines.includes(line),
    );
  }

  return [
    region.region_name,
    region.sigungu_name,
    ...region.matched_stations.map((station) => station.station_name),
  ].some((value) => value.replace(/\s/g, "").includes(normalizedKeyword));
}

/**
 * @function sortMockRegions
 *
 * @param {RegionSearchItem[]} regions - 정렬할 mock 검색 결과입니다.
 * @param {RegionSearchRequest["sort"]} sort - 정렬 기준입니다.
 * @returns {RegionSearchItem[]} - 정렬된 mock 검색 결과입니다.
 * @example sortMockRegions(regions, "housing_cost")
 * @note 백엔드 정렬 응답을 UI에서 확인하기 위한 mock 정렬입니다.
 * @author 목소연
 */
function sortMockRegions(
  regions: RegionSearchItem[],
  sort: RegionSearchRequest["sort"],
): RegionSearchItem[] {
  if (sort === "housing_cost") {
    return [...regions].sort(
      (firstRegion, secondRegion) =>
        (firstRegion.housing_cost.value ?? Number.MAX_SAFE_INTEGER) -
        (secondRegion.housing_cost.value ?? Number.MAX_SAFE_INTEGER),
    );
  }

  if (sort === "target_station_distance") {
    return [...regions].sort(
      (firstRegion, secondRegion) =>
        (firstRegion.target_station_distance_km ?? 0) -
        (secondRegion.target_station_distance_km ?? 0),
    );
  }

  if (sort === "distance") {
    return [...regions].sort(
      (firstRegion, secondRegion) =>
        (firstRegion.distance_km ?? 0) - (secondRegion.distance_km ?? 0),
    );
  }

  return regions;
}

/**
 * @function getMockRecentKeywords
 *
 * @param {number | undefined} size - 조회할 최근 검색어 개수입니다.
 * @returns {RecentRegionKeywordsResponse["recent_keywords"]} - mock 최근 검색어 목록입니다.
 * @example getMockRecentKeywords(10)
 * @note sessionStorage 값이 없으면 Figma의 기본 검색어 목록으로 초기화합니다.
 * @author 목소연
 */
function getMockRecentKeywords(
  size = DEFAULT_RECENT_SIZE,
): RecentRegionKeywordsResponse["recent_keywords"] {
  const keywords = readMockRecentKeywordValues();

  return keywords.slice(0, size).map((keyword, index) => ({
    keyword,
    searched_at: new Date(Date.now() - index * 60000).toISOString(),
  }));
}

/**
 * @function saveMockRecentKeyword
 *
 * @param {string} keyword - 저장할 검색어입니다.
 * @returns {void}
 * @example saveMockRecentKeyword("수유")
 * @note 중복 검색어는 가장 최근 위치로 이동합니다.
 * @author 목소연
 */
function saveMockRecentKeyword(keyword: string): void {
  if (!canUseSessionStorage()) {
    return;
  }

  const nextKeywords = [
    keyword,
    ...readMockRecentKeywordValues().filter(
      (recentKeyword) => recentKeyword !== keyword,
    ),
  ].slice(0, DEFAULT_RECENT_SIZE);

  window.sessionStorage.setItem(
    MOCK_RECENT_KEYWORDS_STORAGE_KEY,
    JSON.stringify(nextKeywords),
  );
}

/**
 * @function deleteMockRecentKeyword
 *
 * @param {string | undefined} keyword - 삭제할 검색어입니다.
 * @returns {void}
 * @example deleteMockRecentKeyword("수유")
 * @note keyword가 없으면 전체 mock 최근 검색어를 삭제합니다.
 * @author 목소연
 */
function deleteMockRecentKeyword(keyword?: string): void {
  if (!canUseSessionStorage()) {
    return;
  }

  if (!keyword) {
    window.sessionStorage.setItem(
      MOCK_RECENT_KEYWORDS_STORAGE_KEY,
      JSON.stringify([]),
    );
    return;
  }

  const nextKeywords = readMockRecentKeywordValues().filter(
    (recentKeyword) => recentKeyword !== keyword,
  );

  window.sessionStorage.setItem(
    MOCK_RECENT_KEYWORDS_STORAGE_KEY,
    JSON.stringify(nextKeywords),
  );
}

/**
 * @function readMockRecentKeywordValues
 *
 * @returns {string[]} - sessionStorage에 저장된 mock 최근 검색어 문자열 목록입니다.
 * @example readMockRecentKeywordValues()
 * @note 손상된 저장값은 Figma 기본 목록으로 복구합니다.
 * @author 목소연
 */
function readMockRecentKeywordValues(): string[] {
  if (!canUseSessionStorage()) {
    return [...MOCK_RECENT_KEYWORDS];
  }

  const rawKeywords = window.sessionStorage.getItem(
    MOCK_RECENT_KEYWORDS_STORAGE_KEY,
  );

  if (!rawKeywords) {
    return [...MOCK_RECENT_KEYWORDS];
  }

  try {
    const parsedKeywords = JSON.parse(rawKeywords) as unknown;

    if (
      Array.isArray(parsedKeywords) &&
      parsedKeywords.every((keyword) => typeof keyword === "string")
    ) {
      return parsedKeywords;
    }

    return [...MOCK_RECENT_KEYWORDS];
  } catch {
    return [...MOCK_RECENT_KEYWORDS];
  }
}

/**
 * @function canUseSessionStorage
 *
 * @returns {boolean} - 현재 환경에서 sessionStorage 접근 가능 여부입니다.
 * @example if (canUseSessionStorage()) { ... }
 * @note SSR 환경에서 mock 저장소 접근을 방어합니다.
 * @author 목소연
 */
function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && "sessionStorage" in window;
}
