import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import { formatHousingCost, getHousingCostLabel } from "@/src/lib/housing";
import {
  createMockHousingCost,
  createMockHousingCostItems,
  resolveSessionContractType,
} from "@/src/lib/mockHousing";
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
    housing_cost: { contract_type: "monthly", value: 56, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 60, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 63, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 58, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 55, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 57, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 62, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 59, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 54, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 50, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 61, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 64, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 70, unit: "만원/월" },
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
    housing_cost: { contract_type: "monthly", value: 58, unit: "만원/월" },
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

const MOCK_HOUSING_COST_BY_REGION_CODE: Record<
  string,
  RegionAnalysisResponse["housing_cost_by_housing_type"]
> = {
  "1174010700": [
    {
      housing_type: "villa",
      average_value: 41,
      seoul_average_value: 48,
    },
    {
      housing_type: "officetel",
      average_value: 56,
      seoul_average_value: 74,
    },
    {
      housing_type: "apartment",
      average_value: 90,
      seoul_average_value: 105,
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
    contract_type: resolveSessionContractType(request.session_id, request.contract_type),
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
    const contractType = resolveSessionContractType(request.session_id, request.contract_type);
    return {
      contract_type: contractType,
      regions: MOCK_MAP_REGIONS.map((region) => ({
        ...region,
        housing_cost: createMockHousingCost(region.housing_cost.value, contractType),
      })),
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
  contractType?: MapRegionsRequest["contract_type"],
): Promise<RegionDetailResponse> {
  if (!hasApiBaseUrl()) {
    const detail = MOCK_REGION_DETAILS[regionCode] ?? MOCK_REGION_DETAILS["1174010700"];
    const resolvedType = resolveSessionContractType(sessionId, contractType);
    const convertSimilar = (regions: typeof detail.similar_regions.score) =>
      regions.map((region) => ({
        ...region,
        housing_cost: createMockHousingCost(region.housing_cost.value, resolvedType),
      }));

    return {
      ...detail,
      housing_cost: createMockHousingCost(detail.housing_cost.value, resolvedType),
      housing_cost_by_housing_type: createMockHousingCostItems(
        detail.housing_cost_by_housing_type,
        resolvedType,
      ),
      similar_regions: {
        score: convertSimilar(detail.similar_regions.score),
        housing_cost: convertSimilar(detail.similar_regions.housing_cost),
        traffic: convertSimilar(detail.similar_regions.traffic),
      },
    };
  }

  return apiFetch<RegionDetailResponse>(
    `/regions/${regionCode}?${createQueryString({
      session_id: sessionId,
      contract_type: contractType,
    })}`,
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
  contract_type: contractType,
  region_code: regionCode,
  session_id: sessionId,
}: RegionAnalysisRequest): Promise<RegionAnalysisResponse> {
  if (!hasApiBaseUrl()) {
    const resolvedType = resolveSessionContractType(sessionId, contractType);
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
        top_percent: Math.max(1, 100 - analysisScore),
        percentile_label: "top",
        display_percent: Math.max(1, 100 - analysisScore),
      },
      comparison: {
        region_average: analysisScore,
        sigungu_average: Math.max(0, analysisScore - 10),
        sido_average: Math.max(0, analysisScore - 15),
      },
      metrics: createMockAnalysisMetrics(category),
      summary: {
        description: createMockAnalysisSummary(category),
        mentioned_metrics: [],
      },
      housing_cost:
        category === "housing"
          ? createMockHousingCost(region.housing_cost.value, resolvedType)
          : null,
      housing_cost_by_housing_type:
        category === "housing"
          ? createMockHousingCostItems(
              MOCK_HOUSING_COST_BY_REGION_CODE[region.region_code] ??
                createMockHousingCostByHousingType(region.housing_cost.value) ?? [],
              resolvedType,
            )
          : [],
      demographics:
        category === "demographics"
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
    `/regions/${regionCode}/analysis?${createQueryString({
      category,
      session_id: sessionId,
      contract_type: contractType,
    })}`,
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
    housingCost: formatHousingCost(region.housing_cost, "데이터 없음"),
    housingCostLabel: getHousingCostLabel(region.housing_cost.contract_type),
    destinationLabel: `${DEFAULT_TARGET_STATION_NAME}까지`,
    travelTime:
      region.commute_minutes === null
        ? "상관 없음"
        : formatCommuteTime(region.commute_minutes),
    eggScore: Math.round(region.score),
  };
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
 * @returns {RegionAnalysisResponse["housing_cost_by_housing_type"]} - mock 주거 유형별 거주비 목록입니다.
 * @example createMockHousingCostByHousingType(56)
 * @note API가 없는 환경의 월세 fixture이며 전세 fixture는 계약 유형별로 변환합니다.
 * @author 목소연
 */
function createMockHousingCostByHousingType(
  averageHousingCost: number | null,
): RegionAnalysisResponse["housing_cost_by_housing_type"] {
  const fallbackAverageHousingCost =
    typeof averageHousingCost === "number" && Number.isFinite(averageHousingCost)
      ? averageHousingCost
      : null;

  return [
    {
      housing_type: "villa",
      average_value: fallbackAverageHousingCost,
      seoul_average_value: 67,
    },
    {
      housing_type: "officetel",
      average_value:
        fallbackAverageHousingCost === null
          ? null
          : Math.round(fallbackAverageHousingCost * 1.2),
      seoul_average_value: 74,
    },
    {
      housing_type: "apartment",
      average_value:
        fallbackAverageHousingCost === null
          ? null
          : Math.round(fallbackAverageHousingCost * 1.65),
      seoul_average_value: 105,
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
  const housingCostByHousingType =
    MOCK_HOUSING_COST_BY_REGION_CODE[region.region_code] ??
    createMockHousingCostByHousingType(region.housing_cost.value);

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
      top_percent: Math.max(1, 100 - region.score),
      percentile_label: "top",
      display_percent: Math.max(1, 100 - region.score),
    },
    housing_cost: region.housing_cost,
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
    housing_cost_by_housing_type: housingCostByHousingType ?? [],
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
      housing_cost: MOCK_MAP_REGIONS.filter(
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
    housing_cost: region.housing_cost,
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
    demographics: region.score,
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
  if (category === "demographics") {
    return [
      createMockPopulationMetric("10대 이하 비율", 12, "top", 26),
      createMockPopulationMetric("20 · 30대 비율", 8, "bottom", 19),
      createMockPopulationMetric("40 · 50대 비율", 14, "bottom", 89),
      createMockPopulationMetric("60 · 70대 비율", 42, "top", 89),
      createMockPopulationMetric("80대 이상 비율", 7, "top", 89),
    ];
  }

  const metricMap: Record<
    Exclude<RegionAnalysisRequest["category"], "demographics">,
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
    metric_key: name,
    display_name: name,
    unit: "점",
    display_value: value,
    top_percent: percent,
    percentile_label: direction,
    display_percent: percent,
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
    demographics:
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
    metric_key: name,
    display_name: name,
    unit: "%",
    display_value: value,
    top_percent: percent,
    percentile_label: direction,
    display_percent: percent,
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
