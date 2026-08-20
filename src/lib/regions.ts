import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import type {
  MapBoundariesRequest,
  MapBoundariesResponse,
  MapBoundary,
  MapRegion,
  MapRegionBoundaryRequest,
  MapRegionFeature,
  MapRegionsRequest,
  MapRegionsResponse,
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
];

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
  const regionsResponse = await getMapRegions(request);
  if (regionsResponse.regions.length === 0) {
    return [];
  }

  const regionCodes = regionsResponse.regions
    .map((region) => region.region_code)
    .join(",");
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
    averageRent: `${region.average_monthly_rent}만 원`,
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
 * @function mergeMapRegionsAndBoundaries
 *
 * @param {MapRegion[]} regions - /map/regions 응답 지역 목록입니다.
 * @param {MapBoundary[]} boundaries - /map/boundaries 응답 경계 목록입니다.
 * @returns {MapRegionFeature[]} - 지도 렌더링에 사용할 병합 데이터입니다.
 * @example mergeMapRegionsAndBoundaries(regions, boundaries)
 * @note 경계가 없는 지역은 polygon 렌더링 대상에서 제외합니다.
 * @author 목소연
 */
function mergeMapRegionsAndBoundaries(
  regions: MapRegion[],
  boundaries: MapBoundary[],
): MapRegionFeature[] {
  const boundaryMap = new Map(
    boundaries.map((boundary) => [boundary.region_code, boundary]),
  );

  return regions.flatMap((region) => {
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
