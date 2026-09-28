import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import type {
  MapBoundariesRequest,
  MapBoundariesResponse,
  MapBoundary,
  MapSigunguBoundariesRequest,
  MapSigunguBoundariesResponse,
  MapRegion,
  MapRegionBoundaryRequest,
  MapRegionFeature,
  MapRegionsRequest,
  MapRegionsResponse,
  RegionAnalysisRequest,
  RegionAnalysisResponse,
  RegionDetailResponse,
  RegionListRequest,
  RegionListResponse,
} from "@/src/types/region";

const DEFAULT_TARGET_STATION_NAME = "수유역";

const MOCK_MAP_REGIONS: MapRegion[] = [
  {
    region_code: "1174010700",
    region_name: "암사동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5516,
    center_lng: 127.1327,
    score: 82,
    average_monthly_rent: 56,
    commute_minutes: 100,
    is_compared: false,
  },
  {
    region_code: "1174010900",
    region_name: "천호동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5443,
    center_lng: 127.1289,
    score: 78,
    average_monthly_rent: 60,
    commute_minutes: 96,
    is_compared: false,
  },
  {
    region_code: "1174010500",
    region_name: "성내동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5289,
    center_lng: 127.1261,
    score: 74,
    average_monthly_rent: 63,
    commute_minutes: 105,
    is_compared: false,
  },
  {
    region_code: "1174010600",
    region_name: "둔촌동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.522,
    center_lng: 127.1415,
    score: 77,
    average_monthly_rent: 58,
    commute_minutes: 102,
    is_compared: false,
  },
  {
    region_code: "1174010100",
    region_name: "명일동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5528,
    center_lng: 127.1448,
    score: 85,
    average_monthly_rent: 55,
    commute_minutes: 93,
    is_compared: false,
  },
  {
    region_code: "1174010800",
    region_name: "길동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5386,
    center_lng: 127.1436,
    score: 80,
    average_monthly_rent: 57,
    commute_minutes: 98,
    is_compared: false,
  },
  {
    region_code: "1174010200",
    region_name: "고덕동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5598,
    center_lng: 127.1518,
    score: 81,
    average_monthly_rent: 62,
    commute_minutes: 106,
    is_compared: false,
  },
  {
    region_code: "1174010300",
    region_name: "상일동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5512,
    center_lng: 127.1645,
    score: 76,
    average_monthly_rent: 59,
    commute_minutes: 112,
    is_compared: false,
  },
  {
    region_code: "1174011000",
    region_name: "강일동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5654,
    center_lng: 127.1734,
    score: 73,
    average_monthly_rent: 54,
    commute_minutes: 118,
    is_compared: false,
  },
  {
    region_code: "1174010400",
    region_name: "초이동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5368,
    center_lng: 127.1642,
    score: 71,
    average_monthly_rent: 50,
    commute_minutes: 121,
    is_compared: false,
  },
  {
    region_code: "1174011100",
    region_name: "미사동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5606,
    center_lng: 127.1872,
    score: 79,
    average_monthly_rent: 61,
    commute_minutes: 115,
    is_compared: false,
  },
  {
    region_code: "1174011200",
    region_name: "풍납동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5331,
    center_lng: 127.1176,
    score: 75,
    average_monthly_rent: 64,
    commute_minutes: 91,
    is_compared: false,
  },
  {
    region_code: "1174011300",
    region_name: "방이동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5154,
    center_lng: 127.1189,
    score: 84,
    average_monthly_rent: 70,
    commute_minutes: 88,
    is_compared: false,
  },
  {
    region_code: "1174011400",
    region_name: "오금동",
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: 37.5033,
    center_lng: 127.1284,
    score: 72,
    average_monthly_rent: 58,
    commute_minutes: 99,
    is_compared: false,
  },
];

const MOCK_MAP_BOUNDARIES: MapBoundary[] = [
  createMockBoundary("1174010700", "암사동", 37.5516, 127.1327, 82, [
    [127.1224, 37.5583],
    [127.1412, 37.5585],
    [127.1441, 37.548],
    [127.1342, 37.5401],
    [127.1194, 37.5443],
    [127.1224, 37.5583],
  ]),
  createMockBoundary("1174010900", "천호동", 37.5443, 127.1289, 78, [
    [127.1186, 37.545],
    [127.1337, 37.5402],
    [127.1303, 37.5305],
    [127.1155, 37.5346],
    [127.1186, 37.545],
  ]),
  createMockBoundary("1174010500", "성내동", 37.5289, 127.1261, 74, [
    [127.1139, 37.5341],
    [127.13, 37.5298],
    [127.1342, 37.5206],
    [127.1181, 37.5182],
    [127.1139, 37.5341],
  ]),
  createMockBoundary("1174010600", "둔촌동", 37.522, 127.1415, 77, [
    [127.1345, 37.5288],
    [127.1512, 37.527],
    [127.1518, 37.5175],
    [127.1363, 37.5181],
    [127.1345, 37.5288],
  ]),
  createMockBoundary("1174010100", "명일동", 37.5528, 127.1448, 85, [
    [127.1415, 37.5586],
    [127.1544, 37.5577],
    [127.1542, 37.5487],
    [127.1447, 37.5474],
    [127.1415, 37.5586],
  ]),
  createMockBoundary("1174010800", "길동", 37.5386, 127.1436, 80, [
    [127.1365, 37.543],
    [127.1515, 37.544],
    [127.1517, 37.532],
    [127.1369, 37.5322],
    [127.1365, 37.543],
  ]),
  createMockBoundary("1174010200", "고덕동", 37.5598, 127.1518, 81, [
    [127.1536, 37.565],
    [127.1662, 37.5628],
    [127.1628, 37.5531],
    [127.1544, 37.5486],
    [127.1536, 37.565],
  ]),
  createMockBoundary("1174010300", "상일동", 37.5512, 127.1645, 76, [
    [127.1626, 37.5569],
    [127.1758, 37.5556],
    [127.1751, 37.5458],
    [127.1634, 37.545],
    [127.1626, 37.5569],
  ]),
  createMockBoundary("1174011000", "강일동", 37.5654, 127.1734, 73, [
    [127.1698, 37.5742],
    [127.1875, 37.5718],
    [127.1892, 37.5608],
    [127.1747, 37.5562],
    [127.1698, 37.5742],
  ]),
  createMockBoundary("1174010400", "초이동", 37.5368, 127.1642, 71, [
    [127.1543, 37.5424],
    [127.1736, 37.5421],
    [127.1718, 37.5312],
    [127.1555, 37.5286],
    [127.1543, 37.5424],
  ]),
  createMockBoundary("1174011100", "미사동", 37.5606, 127.1872, 79, [
    [127.1852, 37.5679],
    [127.1998, 37.5666],
    [127.1992, 37.5555],
    [127.1872, 37.5528],
    [127.1852, 37.5679],
  ]),
  createMockBoundary("1174011200", "풍납동", 37.5331, 127.1176, 75, [
    [127.1058, 37.5398],
    [127.1198, 37.5391],
    [127.1234, 37.5302],
    [127.1112, 37.5251],
    [127.1058, 37.5398],
  ]),
  createMockBoundary("1174011300", "방이동", 37.5154, 127.1189, 84, [
    [127.1087, 37.5226],
    [127.1259, 37.5221],
    [127.1281, 37.5091],
    [127.1132, 37.5068],
    [127.1087, 37.5226],
  ]),
  createMockBoundary("1174011400", "오금동", 37.5033, 127.1284, 72, [
    [127.1191, 37.511],
    [127.1389, 37.5096],
    [127.1395, 37.4973],
    [127.1224, 37.4964],
    [127.1191, 37.511],
  ]),
];

const MOCK_RENT_BY_REGION_CODE: Record<
  string,
  RegionAnalysisResponse["rent_by_housing_type"]
> = {
  "1174010700": [
    {
      housing_type: "villa",
      average_monthly_rent: 41,
      seoul_average_monthly_rent: 48,
    },
    {
      housing_type: "officetel",
      average_monthly_rent: 56,
      seoul_average_monthly_rent: 74,
    },
    {
      housing_type: "apartment",
      average_monthly_rent: 90,
      seoul_average_monthly_rent: 105,
    },
  ],
};

const MOCK_REGION_DETAILS: Record<string, RegionDetailResponse> =
  Object.fromEntries(
    MOCK_MAP_REGIONS.map((region) => [
      region.region_code,
      createMockRegionDetail(region),
    ]),
  );
const HOME_MAP_REGIONS_CACHE_TTL_MS = 60_000;
const homeMapRegionsCache = new Map<
  string,
  {
    expiresAt: number;
    regions: MapRegionFeature[];
  }
>();
const homeMapRegionsInFlight = new Map<string, Promise<MapRegionFeature[]>>();

function createHomeMapRegionsCacheKey(request: MapRegionsRequest): string {
  return createQueryString({
    session_id: request.session_id,
    bounds: request.bounds,
  });
}

/**
 * @function getMapRegions
 *
 * @param {MapRegionsRequest} request - 지도 화면 전용 지역 조회 조건입니다.
 * @returns {Promise<MapRegionsResponse>} - 지도에 표시할 법정동 지역 목록입니다.
 * @example await getMapRegions({ session_id: sessionId, bounds: "..." })
 * @note 명세서의 GET /map/regions를 호출합니다.
 * @author 목소연
 */
export async function getMapRegions(
  request: MapRegionsRequest = {},
): Promise<MapRegionsResponse> {
  if (!hasApiBaseUrl()) {
    return {
      regions: MOCK_MAP_REGIONS,
    };
  }

  return apiFetch<MapRegionsResponse>(
    `/map/regions?${createQueryString(request)}`,
  );
}

/**
 * @function getMapBoundaries
 *
 * @param {MapBoundariesRequest} request - 지도 법정동 경계 조회 조건입니다.
 * @returns {Promise<MapBoundariesResponse>} - GeoJSON geometry가 포함된 경계 목록입니다.
 * @example await getMapBoundaries({ region_codes: "1174010700", include_score: true })
 * @note 명세서의 GET /map/boundaries를 호출합니다.
 * @author 목소연
 */
export async function getMapBoundaries(
  request: MapBoundariesRequest = {},
): Promise<MapBoundariesResponse> {
  if (!hasApiBaseUrl()) {
    return {
      boundaries: filterMockBoundaries(request),
    };
  }

  return apiFetch<MapBoundariesResponse>(
    `/map/boundaries?${createQueryString(request)}`,
  );
}

/**
 * @function getMapSigunguBoundaries
 *
 * @param {MapSigunguBoundariesRequest} request - 지도 시군구 경계 조회 조건입니다.
 * @returns {Promise<MapSigunguBoundariesResponse>} - GeoJSON FeatureCollection 형태의 시군구 경계 목록입니다.
 * @example await getMapSigunguBoundaries({ sido_code: "11", simplify: true })
 * @note 명세서의 GET /map/sigungu-boundaries를 호출합니다.
 * @author 목소연
 */
export async function getMapSigunguBoundaries(
  request: MapSigunguBoundariesRequest = {},
): Promise<MapSigunguBoundariesResponse> {
  if (!hasApiBaseUrl()) {
    return createMockSigunguBoundariesResponse();
  }

  return apiFetch<MapSigunguBoundariesResponse>(
    `/map/sigungu-boundaries?${createQueryString({
      sido_code: request.sido_code ?? "11",
      bounds: request.bounds,
      simplify: request.simplify ?? true,
    })}`,
  );
}

/**
 * @function getMapRegionBoundary
 *
 * @param {MapRegionBoundaryRequest} request - 단일 법정동 경계 조회 조건입니다.
 * @returns {Promise<MapBoundary>} - 단일 법정동 GeoJSON 경계입니다.
 * @example await getMapRegionBoundary({ region_code: "1174010700", include_score: true })
 * @note 명세서의 GET /map/regions/{region_code}/boundary를 호출합니다.
 * @author 목소연
 */
export async function getMapRegionBoundary({
  include_score: includeScore,
  region_code: regionCode,
}: MapRegionBoundaryRequest): Promise<MapBoundary> {
  if (!hasApiBaseUrl()) {
    return (
      MOCK_MAP_BOUNDARIES.find(
        (boundary) => boundary.region_code === regionCode,
      ) ?? MOCK_MAP_BOUNDARIES[0]
    );
  }

  return apiFetch<MapBoundary>(
    `/map/regions/${regionCode}/boundary?${createQueryString({
      include_score: includeScore,
    })}`,
  );
}

/**
 * @function getRegions
 *
 * @param {RegionListRequest} request - 지역 목록 조회 조건입니다.
 * @returns {Promise<RegionListResponse>} - 행정동/법정동 목록입니다.
 * @example await getRegions({ keyword: "수유" })
 * @note 명세서의 GET /regions를 호출합니다.
 * @author 목소연
 */
export async function getRegions(
  request: RegionListRequest = {},
): Promise<RegionListResponse> {
  if (!hasApiBaseUrl()) {
    return {
      regions: MOCK_MAP_REGIONS.map((region) => ({
        region_code: region.region_code,
        region_name: region.region_name,
        sigungu_code: region.sigungu_code,
        sigungu_name: region.sigungu_name,
        admin_code: Number(`${region.sigungu_code}62000`),
        admin_name: `${region.region_name}1동`,
        center_lat: region.center_lat,
        center_lng: region.center_lng,
      })),
    };
  }

  return apiFetch<RegionListResponse>(`/regions?${createQueryString(request)}`);
}

/**
 * @function getRegionDetail
 *
 * @param {string} regionCode - 상세 조회할 법정동 코드입니다.
 * @param {string | undefined} sessionId - 통근시간 개인화에 사용할 세션 ID입니다.
 * @returns {Promise<RegionDetailResponse>} - 지역 상세 조회 응답입니다.
 * @example await getRegionDetail("1174010700", sessionId)
 * @note 명세서의 GET /regions/{region_code}를 호출합니다.
 * @author 목소연
 */
export async function getRegionDetail(
  regionCode: string,
  sessionId?: string,
): Promise<RegionDetailResponse> {
  if (!hasApiBaseUrl()) {
    return MOCK_REGION_DETAILS[regionCode] ?? MOCK_REGION_DETAILS["1174010700"];
  }

  return apiFetch<RegionDetailResponse>(
    `/regions/${regionCode}?${createQueryString({ session_id: sessionId })}`,
  );
}

/**
 * @function getRegionAnalysis
 *
 * @param {RegionAnalysisRequest} request - 지역 코드와 상세 분석 카테고리입니다.
 * @returns {Promise<RegionAnalysisResponse>} - 카테고리별 지역 상세 분석 응답입니다.
 * @example await getRegionAnalysis({ region_code: "1174010700", category: "housing" })
 * @note 명세서의 GET /regions/{region_code}/analysis를 호출합니다.
 * @author 목소연
 */
export async function getRegionAnalysis({
  category,
  region_code: regionCode,
}: RegionAnalysisRequest): Promise<RegionAnalysisResponse> {
  if (!hasApiBaseUrl()) {
    const region =
      MOCK_MAP_REGIONS.find((mapRegion) => mapRegion.region_code === regionCode) ??
      MOCK_MAP_REGIONS[0];
    const analysisScore = getMockAnalysisScore(region, category);

    return {
      region_code: region.region_code,
      region_name: region.region_name,
      sido_code: "11",
      sido_name: "서울특별시",
      sigungu_code: region.sigungu_code,
      sigungu_name: region.sigungu_name,
      category,
      data_version: "2026.06",
      score: analysisScore,
      percentile: {
        direction: "top",
        percent: Math.max(1, 100 - analysisScore),
      },
      comparison: {
        region_average: analysisScore,
        sigungu_average: Math.max(0, analysisScore - 10),
        sido_average: Math.max(0, analysisScore - 15),
      },
      metrics: createMockAnalysisMetrics(category),
      summary: {
        description: createMockAnalysisSummary(category),
      },
      rent_by_housing_type:
        MOCK_RENT_BY_REGION_CODE[region.region_code] ??
        createMockRentByHousingType(region.average_monthly_rent),
      demographics:
        category === "population"
          ? {
              age_groups: [
                { label: "10대 이하", ratio: 12 },
                { label: "20 · 30대", ratio: 8 },
                { label: "40 · 50대", ratio: 14 },
                { label: "60 · 70대", ratio: 42 },
                { label: "80대 이상", ratio: 7 },
              ],
              foreign_resident_ratio: 18,
              single_household_ratio: 48.5,
            }
          : undefined,
    };
  }

  return apiFetch<RegionAnalysisResponse>(
    `/regions/${regionCode}/analysis?${createQueryString({ category })}`,
  );
}

/**
 * @function getHomeMapRegions
 *
 * @param {MapRegionsRequest} request - 지도 화면 지역 조회 조건입니다.
 * @returns {Promise<MapRegionFeature[]>} - 지역 정보와 GeoJSON 경계를 합친 화면용 목록입니다.
 * @example await getHomeMapRegions({ session_id: sessionId })
 * @note /map/regions와 /map/boundaries를 region_code 기준으로 병합합니다.
 * @author 목소연
 */
export async function getHomeMapRegions(
  request: MapRegionsRequest = {},
): Promise<MapRegionFeature[]> {
  const cacheKey = createHomeMapRegionsCacheKey(request);
  const cachedRegions = homeMapRegionsCache.get(cacheKey);

  if (cachedRegions && cachedRegions.expiresAt > Date.now()) {
    return cachedRegions.regions;
  }

  const inFlightRequest = homeMapRegionsInFlight.get(cacheKey);

  if (inFlightRequest) {
    return inFlightRequest;
  }

  const requestPromise = loadHomeMapRegions(request).finally(() => {
    homeMapRegionsInFlight.delete(cacheKey);
  });

  homeMapRegionsInFlight.set(cacheKey, requestPromise);

  const regions = await requestPromise;

  homeMapRegionsCache.set(cacheKey, {
    expiresAt: Date.now() + HOME_MAP_REGIONS_CACHE_TTL_MS,
    regions,
  });

  return regions;
}

async function loadHomeMapRegions(
  request: MapRegionsRequest = {},
): Promise<MapRegionFeature[]> {
  const regionsResponse = await getMapRegions(request);
  if (regionsResponse.regions.length === 0) {
    return [];
  }

  const regionCodes = Array.from(
    new Set(regionsResponse.regions.map((region) => region.region_code)),
  ).join(",");
  const boundariesResponse = await getMapBoundaries({
    region_codes: regionCodes,
    include_score: true,
  });

  return mergeMapRegionsAndBoundaries(
    regionsResponse.regions,
    boundariesResponse.boundaries,
  );
}

/**
 * @function createRegionSheetData
 *
 * @param {MapRegionFeature} region - 선택된 지도 지역 데이터입니다.
 * @returns {object} - BottomSheet map variant가 사용하는 지역 요약 데이터입니다.
 * @example createRegionSheetData(region)
 * @note /map/regions 응답 필드를 공통 BottomSheet의 camelCase prop으로 매핑합니다.
 * @author 목소연
 */
export function createRegionSheetData(region: MapRegionFeature) {
  return {
    regionName: region.region_name,
    districtName: region.sigungu_name,
    averageRent: formatNullableRentAmount(region.average_monthly_rent),
    destinationLabel: `${DEFAULT_TARGET_STATION_NAME}까지`,
    travelTime:
      region.commute_minutes === null
        ? "상관 없음"
        : formatCommuteTime(region.commute_minutes),
    eggScore: Math.round(region.score),
  };
}

/**
 * @function formatNullableRentAmount
 *
 * @param {number | null | undefined} value - 평균 월세 값입니다.
 * @returns {string} - 화면에 표시할 평균 월세 문구입니다.
 * @example formatNullableRentAmount(56)
 * @note 월세 응답이 없을 때 0으로 대체하지 않습니다.
 * @author 목소연
 */
function formatNullableRentAmount(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? `${Math.round(value)}만 원`
    : "데이터 없음";
}

/**
 * @function createMockBoundary
 *
 * @param {string} regionCode - 법정동 코드입니다.
 * @param {string} regionName - 법정동 이름입니다.
 * @param {number} centerLat - 중심 위도입니다.
 * @param {number} centerLng - 중심 경도입니다.
 * @param {number} score - 노른 점수입니다.
 * @param {MapBoundary["geometry"]["coordinates"][number]} coordinates - GeoJSON polygon 좌표입니다.
 * @returns {MapBoundary} - mock 지도 경계 데이터입니다.
 * @example createMockBoundary("1174010700", "암사동", 37.55, 127.12, 82, coordinates)
 * @note mock 데이터도 실제 명세의 GeoJSON geometry 형태를 따릅니다.
 * @author 목소연
 */
function createMockBoundary(
  regionCode: string,
  regionName: string,
  centerLat: number,
  centerLng: number,
  score: number,
  coordinates: [number, number][],
): MapBoundary {
  return {
    region_code: regionCode,
    region_name: regionName,
    sigungu_code: "11740",
    sigungu_name: "강동구",
    center_lat: centerLat,
    center_lng: centerLng,
    score,
    geometry: {
      type: "Polygon",
      coordinates: [coordinates],
    },
  };
}

/**
 * @function createMockSigunguBoundariesResponse
 *
 * @returns {MapSigunguBoundariesResponse} - 개발 환경용 시군구 경계 FeatureCollection입니다.
 * @example createMockSigunguBoundariesResponse()
 * @note 실제 API가 없을 때도 줌 레벨별 경계 표시 동작을 확인할 수 있게 합니다.
 * @author 목소연
 */
function createMockSigunguBoundariesResponse(): MapSigunguBoundariesResponse {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {
          sigungu_code: "11740",
          sigungu_name: "강동구",
          sido_code: "11",
          sido_name: "서울특별시",
          center_lat: 37.545,
          center_lng: 127.14,
        },
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [127.105, 37.515],
              [127.18, 37.515],
              [127.18, 37.575],
              [127.105, 37.575],
              [127.105, 37.515],
            ],
          ],
        },
      },
    ],
  };
}

/**
 * @function mergeMapRegionsAndBoundaries
 *
 * @param {MapRegion[]} regions - /map/regions 응답 지역 목록입니다.
 * @param {MapBoundary[]} boundaries - /map/boundaries 응답 경계 목록입니다.
 * @returns {MapRegionFeature[]} - 지도 렌더링에 사용할 병합 데이터입니다.
 * @example mergeMapRegionsAndBoundaries(regions, boundaries)
 * @note 경계가 없는 지역은 제외하고 역 매핑 등으로 중복된 법정동은 region_code 기준으로 한 번만 병합합니다.
 * @author 목소연
 */
function mergeMapRegionsAndBoundaries(
  regions: MapRegion[],
  boundaries: MapBoundary[],
): MapRegionFeature[] {
  const boundaryMap = new Map(
    boundaries.map((boundary) => [boundary.region_code, boundary]),
  );
  const uniqueRegionMap = new Map<string, MapRegion>();

  regions.forEach((region) => {
    if (!uniqueRegionMap.has(region.region_code)) {
      uniqueRegionMap.set(region.region_code, region);
    }
  });

  return Array.from(uniqueRegionMap.values()).flatMap((region) => {
    const boundary = boundaryMap.get(region.region_code);

    if (!boundary) {
      return [];
    }

    return [
      {
        ...region,
        geometry: boundary.geometry,
      },
    ];
  });
}

/**
 * @function createMockRentByHousingType
 *
 * @param {number | null} averageMonthlyRent - 지도 조회 응답의 평균 월세입니다.
 * @returns {RegionAnalysisResponse["rent_by_housing_type"]} - mock 주거 유형별 월세 목록입니다.
 * @example createMockRentByHousingType(56)
 * @note 서버 배포 전 사이드패널 월세 차트 데모를 위한 fallback 데이터입니다.
 * @author 목소연
 */
function createMockRentByHousingType(
  averageMonthlyRent: number | null,
): RegionAnalysisResponse["rent_by_housing_type"] {
  const fallbackAverageMonthlyRent =
    typeof averageMonthlyRent === "number" && Number.isFinite(averageMonthlyRent)
      ? averageMonthlyRent
      : null;

  return [
    {
      housing_type: "villa",
      average_monthly_rent: fallbackAverageMonthlyRent,
      seoul_average_monthly_rent: 67,
    },
    {
      housing_type: "officetel",
      average_monthly_rent:
        fallbackAverageMonthlyRent === null
          ? null
          : Math.round(fallbackAverageMonthlyRent * 1.2),
      seoul_average_monthly_rent: 74,
    },
    {
      housing_type: "apartment",
      average_monthly_rent:
        fallbackAverageMonthlyRent === null
          ? null
          : Math.round(fallbackAverageMonthlyRent * 1.65),
      seoul_average_monthly_rent: 105,
    },
  ];
}

/**
 * @function createMockRegionDetail
 *
 * @param {MapRegion} region - 지도 조회 mock 지역입니다.
 * @returns {RegionDetailResponse} - 상세 페이지에서 사용할 mock 상세 데이터입니다.
 * @example createMockRegionDetail(region)
 * @note API 연결 전에도 region_code별 상세 화면을 확인하기 위한 데이터입니다.
 * @author 목소연
 */
function createMockRegionDetail(region: MapRegion): RegionDetailResponse {
  const rentByHousingType =
    MOCK_RENT_BY_REGION_CODE[region.region_code] ??
    createMockRentByHousingType(region.average_monthly_rent);

  return {
    region_code: region.region_code,
    region_name: region.region_name,
    sido_code: "11",
    sido_name: "서울특별시",
    sigungu_code: region.sigungu_code,
    sigungu_name: region.sigungu_name,
    center_lat: region.center_lat,
    center_lng: region.center_lng,
    data_version: "2026.06",
    score: region.score,
    rank_percentile: {
      direction: "top",
      percent: Math.max(1, 100 - region.score),
    },
    average_monthly_rent: region.average_monthly_rent,
    commute: {
      target_station_id: "station_0028",
      target_station_name: DEFAULT_TARGET_STATION_NAME,
      minutes: region.commute_minutes,
    },
    summary: {
      short_summary: "교통이 편리하고 주거비 부담이 적은 지역",
      summary_text:
        "생활 편의와 교통 접근성을 함께 확인하기 좋은 주거 중심 동네예요.",
    },
    scores: {
      noise: region.score,
      safety: 92,
      convenience: 58,
      traffic: 54,
      base_score: region.score,
      housing: 82,
      education: 78,
    },
    top_features: ["traffic", "housing"],
    rent_by_housing_type: rentByHousingType ?? [],
    nearby_stations: [
      {
        station_id: "station_0028",
        station_name: "잠실역",
        lines: ["2", "8"],
        distance_km: 1.4,
      },
    ],
    similar_regions: {
      score: MOCK_MAP_REGIONS.filter(
        (mapRegion) => mapRegion.region_code !== region.region_code,
      )
        .slice(0, 3)
        .map(createMockSimilarRegion),
      rent: MOCK_MAP_REGIONS.filter(
        (mapRegion) => mapRegion.region_code !== region.region_code,
      )
        .slice(1, 4)
        .map(createMockSimilarRegion),
      traffic: MOCK_MAP_REGIONS.filter(
        (mapRegion) => mapRegion.region_code !== region.region_code,
      )
        .slice(2, 5)
        .map(createMockSimilarRegion),
    },
  };
}

/**
 * @function createMockSimilarRegion
 *
 * @param {MapRegion} region - 유사 지역으로 표시할 mock 지역입니다.
 * @param {number} index - 유사 지역 순번입니다.
 * @returns {RegionDetailResponse["similar_regions"]["score"][number]} - 유사 지역 카드 데이터입니다.
 * @example createMockSimilarRegion(region, 0)
 * @note 상세 mock 데이터의 유사 지역 탭을 구성합니다.
 * @author 목소연
 */
function createMockSimilarRegion(region: MapRegion, index: number) {
  return {
    region_code: region.region_code,
    region_name: region.region_name,
    sigungu_name: region.sigungu_name,
    score: Math.max(70, region.score - index),
    average_monthly_rent: region.average_monthly_rent,
    commute_minutes: region.commute_minutes,
    scores: {
      traffic: Math.min(100, 54 + index * 7),
      convenience: Math.max(0, 92 - index * 4),
      safety: Math.max(0, 92 - index * 6),
      noise: Math.max(0, region.score - index * 2),
    },
  };
}

/**
 * @function getMockAnalysisScore
 *
 * @param {MapRegion} region - 분석 대상 mock 지역입니다.
 * @param {RegionAnalysisRequest["category"]} category - 분석 카테고리입니다.
 * @returns {number} - 카테고리별 mock 점수입니다.
 * @example getMockAnalysisScore(region, "traffic")
 * @note API 연결 전 세부 점수 탭 확인을 위한 임시 응답값입니다.
 * @author 목소연
 */
function getMockAnalysisScore(
  region: MapRegion,
  category: RegionAnalysisRequest["category"],
): number {
  const scoreMap: Record<RegionAnalysisRequest["category"], number> = {
    convenience: 58,
    housing: 82,
    noise: region.score,
    population: region.score,
    safety: 92,
    traffic: 54,
  };

  return scoreMap[category];
}

/**
 * @function createMockAnalysisMetrics
 *
 * @param {RegionAnalysisRequest["category"]} category - 분석 카테고리입니다.
 * @returns {NonNullable<RegionAnalysisResponse["metrics"]>} - 카테고리별 mock 지표 목록입니다.
 * @example createMockAnalysisMetrics("safety")
 * @note 서버 배포 전에도 상세 점수 UI를 응답 기반 구조로 확인하기 위한 데이터입니다.
 * @author 목소연
 */
function createMockAnalysisMetrics(
  category: RegionAnalysisRequest["category"],
): NonNullable<RegionAnalysisResponse["metrics"]> {
  if (category === "population") {
    return [
      createMockPopulationMetric("10대 이하 비율", 12, "top", 26),
      createMockPopulationMetric("20 · 30대 비율", 8, "bottom", 19),
      createMockPopulationMetric("40 · 50대 비율", 14, "bottom", 89),
      createMockPopulationMetric("60 · 70대 비율", 42, "top", 89),
      createMockPopulationMetric("80대 이상 비율", 7, "top", 89),
    ];
  }

  const metricMap: Record<
    Exclude<RegionAnalysisRequest["category"], "population">,
    Array<{
      direction: "top" | "bottom";
      name: string;
      percent: number;
      value: number;
    }>
  > = {
    convenience: [
      { direction: "top", name: "편의점 접근성", percent: 24, value: 92 },
      { direction: "top", name: "병원 접근성", percent: 31, value: 88 },
      { direction: "bottom", name: "대형마트 거리", percent: 18, value: 76 },
    ],
    housing: [
      { direction: "top", name: "월세 안정성", percent: 28, value: 82 },
      { direction: "bottom", name: "전세가 변동성", percent: 19, value: 61 },
      { direction: "top", name: "주거 선택지", percent: 35, value: 78 },
    ],
    noise: [
      { direction: "bottom", name: "소음 민원 건수", percent: 19, value: 82 },
      { direction: "top", name: "야간 정온성", percent: 26, value: 88 },
      { direction: "bottom", name: "교통 소음", percent: 24, value: 74 },
    ],
    safety: [
      { direction: "top", name: "5대 범죄 신고", percent: 26, value: 92 },
      { direction: "bottom", name: "CCTV 밀도", percent: 19, value: 86 },
      { direction: "bottom", name: "안전 비상벨", percent: 19, value: 84 },
    ],
    traffic: [
      { direction: "top", name: "지하철 접근성", percent: 32, value: 74 },
      { direction: "top", name: "버스 노선 밀도", percent: 28, value: 68 },
      { direction: "bottom", name: "환승 소요", percent: 22, value: 58 },
    ],
  };

  return metricMap[category].map(({ direction, name, percent, value }) => ({
    description: `${name}을 나타내는 지표입니다.`,
    name,
    percentile: {
      direction,
      percent,
    },
    tooltip_key: name,
    unit: "점",
    value,
  }));
}

/**
 * @function createMockAnalysisSummary
 *
 * @param {RegionAnalysisRequest["category"]} category - 분석 카테고리입니다.
 * @returns {string} - 카테고리별 mock 요약 문구입니다.
 * @example createMockAnalysisSummary("traffic")
 * @author 목소연
 */
function createMockAnalysisSummary(
  category: RegionAnalysisRequest["category"],
): string {
  const summaryMap: Record<RegionAnalysisRequest["category"], string> = {
    convenience:
      "생활 편의시설 접근성이 좋아 일상적인 생활 동선이 짧은 편이에요.",
    housing:
      "서울 평균 대비 월세 부담이 낮고 주거 선택지도 비교적 안정적이에요.",
    noise:
      "생활 소음은 안정적인 편이지만 일부 교통 소음 지표는 함께 확인이 필요해요.",
    population:
      "중장년 가족 세대 비율이 높고 고령 인구도 상위권이에요. 조용하고 정주 성격이 강한 주거지로, 활발한 상권보다 생활 안정성에 유리해요.",
    safety:
      "범죄 신고 건수가 유사 생활권 대비 낮고 안전 인프라 접근성이 양호해요.",
    traffic:
      "지하철과 버스 접근성이 고르게 분포해 출퇴근 경로 선택지가 있는 편이에요.",
  };

  return summaryMap[category];
}

/**
 * @function createMockPopulationMetric
 *
 * @param {string} name - 인구 지표 이름입니다.
 * @param {number} value - 인구 지표 비율 값입니다.
 * @param {"top" | "bottom"} direction - 퍼센타일 방향입니다.
 * @param {number} percent - 퍼센타일 값입니다.
 * @returns {RegionAnalysisResponse["metrics"][number]} - mock 인구 지표입니다.
 * @example createMockPopulationMetric("10대 이하 비율", 12, "top", 26)
 * @note API 연결 전 인구 특성 탭을 응답값 기반 구조로 확인하기 위한 데이터입니다.
 * @author 목소연
 */
function createMockPopulationMetric(
  name: string,
  value: number,
  direction: "top" | "bottom",
  percent: number,
): NonNullable<RegionAnalysisResponse["metrics"]>[number] {
  return {
    name,
    unit: "%",
    value,
    percentile: {
      direction,
      percent,
    },
    tooltip_key: name,
    description: `${name}을 나타내는 지표입니다.`,
  };
}

/**
 * @function filterMockBoundaries
 *
 * @param {MapBoundariesRequest} request - mock 경계 조회 조건입니다.
 * @returns {MapBoundary[]} - 요청 조건에 맞춘 mock 경계 목록입니다.
 * @example filterMockBoundaries({ region_codes: "1174010700" })
 * @note API 연결 전에도 region_codes/sigungu_code 조건을 확인할 수 있게 합니다.
 * @author 목소연
 */
function filterMockBoundaries(request: MapBoundariesRequest): MapBoundary[] {
  const requestedRegionCodes = request.region_codes?.split(",").filter(Boolean);

  return MOCK_MAP_BOUNDARIES.filter((boundary) => {
    if (
      requestedRegionCodes?.length &&
      !requestedRegionCodes.includes(boundary.region_code)
    ) {
      return false;
    }

    if (
      request.sigungu_code &&
      boundary.sigungu_code !== request.sigungu_code
    ) {
      return false;
    }

    return true;
  });
}

/**
 * @function createQueryString
 *
 * @param {object} request - query parameter 객체입니다.
 * @returns {string} - URLSearchParams로 직렬화한 query string입니다.
 * @example createQueryString({ include_score: true })
 * @note undefined 값은 query에서 제외하고 boolean은 문자열로 변환합니다.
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
 * @function formatCommuteTime
 *
 * @param {number} minutes - 이동 시간 분 단위 값입니다.
 * @returns {string} - 화면에 표시할 이동 시간 문구입니다.
 * @example formatCommuteTime(100)
 * @note 60분 이상은 n시간 m분 형식으로 표시합니다.
 * @author 목소연
 */
function formatCommuteTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}분`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}시간`;
  }

  return `${hours}시간 ${remainingMinutes}분`;
}
