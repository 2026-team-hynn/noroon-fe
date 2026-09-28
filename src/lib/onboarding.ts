import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import type {
  OnboardingDetailResponse,
  OnboardingMutationResponse,
  OnboardingSaveRequest,
  OnboardingUpdateRequest,
  StationSearchRequest,
  StationSearchResponse,
  StationSearchResult,
} from "@/src/types/onboarding";

const STORAGE_ONBOARDING_KEY_PREFIX = "noroon:onboarding:";

const MOCK_STATIONS: StationSearchResult[] = [
  {
    station_id: "station_0001",
    station_name: "서울역",
    lines: ["1", "4", "gj", "gh"],
    distance_km: 1.4,
  },
  {
    station_id: "station_0028",
    station_name: "잠실역",
    lines: ["2", "8"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0031",
    station_name: "수유역",
    lines: ["4"],
    distance_km: 5.3,
  },
  {
    station_id: "station_0042",
    station_name: "홍대입구역",
    lines: ["2", "gj", "gh"],
    distance_km: 8.1,
  },
  {
    station_id: "station_0054",
    station_name: "서울대입구역",
    lines: ["2"],
    distance_km: 9.6,
  },
  {
    station_id: "station_0061",
    station_name: "동대문역",
    lines: ["1", "4"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0062",
    station_name: "건대입구역",
    lines: ["2", "7"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0063",
    station_name: "한양대역",
    lines: ["2"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0064",
    station_name: "대흥역",
    lines: ["6"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0065",
    station_name: "어린이대공원역",
    lines: ["7"],
    distance_km: 12.4,
  },
  {
    station_id: "station_0066",
    station_name: "대림역",
    lines: ["2", "7"],
    distance_km: 12.4,
  },
];

/**
 * @function saveOnboardingSetup
 *
 * @param {OnboardingSaveRequest} request - 저장할 셋업 입력값입니다.
 * @returns {Promise<OnboardingMutationResponse>} - 온보딩 저장 결과입니다.
 * @example await saveOnboardingSetup({ session_id, deposit_budget: 5000 })
 * @note API 서버가 연결되지 않은 개발 단계에서는 데모 응답을 반환합니다.
 * @author 목소연
 */
export async function saveOnboardingSetup(
  request: OnboardingSaveRequest,
): Promise<OnboardingMutationResponse> {
  const onboardingDetail = createMockOnboardingDetailFromSaveRequest(request);

  if (!hasApiBaseUrl()) {
    setStoredOnboardingDetail(onboardingDetail);

    return {
      session_id: request.session_id,
      message: "온보딩 정보가 저장되었습니다.",
    };
  }

  if (!hasOnboardingPreference(request)) {
    setStoredOnboardingDetail(onboardingDetail);

    return {
      session_id: request.session_id,
      message: "온보딩 정보가 저장되었습니다.",
    };
  }

  const response = await apiFetch<OnboardingMutationResponse>("/onboarding", {
    method: "POST",
    body: request,
  });

  setStoredOnboardingDetail(onboardingDetail);

  return response;
}

/**
 * @function hasOnboardingPreference
 *
 * @param {OnboardingSaveRequest} request - 저장할 온보딩 요청 body입니다.
 * @returns {boolean} - session_id 외에 실제 설정값이 있는지 여부입니다.
 * @example hasOnboardingPreference({ session_id: "demo" })
 * @note 모든 항목이 상관 없음이면 백엔드 입력 검증을 피하고 로컬 상태만 저장합니다.
 * @author 목소연
 */
function hasOnboardingPreference(request: OnboardingSaveRequest): boolean {
  return Boolean(
    request.deposit_budget !== undefined ||
      request.monthly_budget !== undefined ||
      request.residence_period_months !== undefined ||
      request.target_station_id !== undefined ||
      request.target_station_name !== undefined ||
      request.max_commute_minutes !== undefined,
  );
}

/**
 * @function getOnboardingSetup
 *
 * @param {string} sessionId - 조회할 비로그인 사용자 세션 ID입니다.
 * @returns {Promise<OnboardingDetailResponse>} - 저장된 셋업 정보입니다.
 * @example await getOnboardingSetup(sessionId)
 * @note 수정 후 재진입에서도 최신 서버 값을 표시하도록 브라우저 GET 캐시를 사용하지 않습니다.
 * @author 목소연
 */
export async function getOnboardingSetup(
  sessionId: string,
): Promise<OnboardingDetailResponse> {
  if (!hasApiBaseUrl()) {
    return (
      getStoredOnboardingDetail(sessionId) ?? createMockOnboardingDetail(sessionId)
    );
  }

  const response = await apiFetch<OnboardingDetailResponse>(
    `/onboarding/${sessionId}`,
    { cache: "no-store" },
  );

  setStoredOnboardingDetail(response);

  return response;
}

/**
 * @function updateOnboardingSetup
 *
 * @param {string} sessionId - 수정할 비로그인 사용자 세션 ID입니다.
 * @param {OnboardingUpdateRequest} request - 수정할 셋업 입력값입니다.
 * @returns {Promise<OnboardingMutationResponse>} - 온보딩 수정 결과입니다.
 * @example await updateOnboardingSetup(sessionId, { monthly_budget: 90 })
 * @note PATCH 성공 후 같은 세션의 로컬 상세값도 갱신해 화면 간 상태를 동기화합니다.
 * @author 목소연
 */
export async function updateOnboardingSetup(
  sessionId: string,
  request: OnboardingUpdateRequest,
): Promise<OnboardingMutationResponse> {
  if (!hasApiBaseUrl()) {
    setStoredOnboardingDetail(
      createMockOnboardingDetailFromUpdateRequest(sessionId, request),
    );

    return {
      session_id: sessionId,
      message: "온보딩 정보가 수정되었습니다.",
    };
  }

  const response = await apiFetch<OnboardingMutationResponse>(
    `/onboarding/${sessionId}`,
    {
      method: "PATCH",
      body: request,
    },
  );
  setStoredOnboardingDetail(
    createMockOnboardingDetailFromUpdateRequest(sessionId, request),
  );

  return response;
}

/**
 * @function searchStations
 *
 * @param {StationSearchRequest} request - 역 검색 키워드와 선택적 위치 정보입니다.
 * @returns {Promise<StationSearchResponse>} - 자동완성용 지하철 역 목록입니다.
 * @example await searchStations({ keyword: "서울" })
 * @note setup 기준 역 검색은 서버 배포 전 mock 목록으로 UI 확인을 지원합니다.
 * @author 목소연
 */
export async function searchStations(
  request: StationSearchRequest,
): Promise<StationSearchResponse> {
  const normalizedKeyword = request.keyword.trim();

  if (!normalizedKeyword) {
    return {
      keyword: request.keyword,
      stations: [],
    };
  }

  if (!hasApiBaseUrl()) {
    return createMockStationSearchResponse(normalizedKeyword);
  }

  const searchParams = new URLSearchParams({ keyword: normalizedKeyword });

  if (request.lat !== undefined) {
    searchParams.set("lat", String(request.lat));
  }

  if (request.lng !== undefined) {
    searchParams.set("lng", String(request.lng));
  }

  return apiFetch<StationSearchResponse>(
    `/search/stations?${searchParams.toString()}`,
  );
}

/**
 * @function createMockOnboardingDetail
 *
 * @param {string} sessionId - 데모 응답에 사용할 세션 ID입니다.
 * @returns {OnboardingDetailResponse} - 개발 단계용 셋업 조회 응답입니다.
 * @example createMockOnboardingDetail(sessionId)
 * @note 실제 서버 연동 전 /setup/edit 퍼블리싱에서 사용할 수 있는 기본 데이터입니다.
 * @author 목소연
 */
function createMockOnboardingDetail(
  sessionId: string,
): OnboardingDetailResponse {
  return {
    session_id: sessionId,
    deposit_budget: 5000,
    monthly_budget: 80,
    residence_period_months: 24,
    target_station: MOCK_STATIONS[1],
    max_commute_minutes: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

/**
 * @function createMockOnboardingDetailFromSaveRequest
 *
 * @param {OnboardingSaveRequest} request - 개발 단계에서 저장할 셋업 입력값입니다.
 * @returns {OnboardingDetailResponse} - sessionStorage에 저장할 온보딩 상세 mock입니다.
 * @example createMockOnboardingDetailFromSaveRequest(request)
 * @note 서버 배포 전 /setup과 /setup/edit 사이의 입력값 연속성을 보장합니다.
 * @author 목소연
 */
function createMockOnboardingDetailFromSaveRequest(
  request: OnboardingSaveRequest,
): OnboardingDetailResponse {
  const now = new Date().toISOString();

  return {
    session_id: request.session_id,
    deposit_budget: request.deposit_budget,
    monthly_budget: request.monthly_budget,
    residence_period_months: request.residence_period_months,
    target_station: createMockStationFromRequest(
      request.target_station_id,
      request.target_station_name,
    ),
    max_commute_minutes: request.max_commute_minutes,
    created_at: now,
    updated_at: now,
  };
}

/**
 * @function createMockOnboardingDetailFromUpdateRequest
 *
 * @param {string} sessionId - 수정할 비로그인 사용자 세션 ID입니다.
 * @param {OnboardingUpdateRequest} request - 개발 단계에서 수정할 셋업 입력값입니다.
 * @returns {OnboardingDetailResponse} - sessionStorage에 저장할 온보딩 상세 mock입니다.
 * @example createMockOnboardingDetailFromUpdateRequest(sessionId, request)
 * @note 백엔드 PATCH와 동일하게 생략한 필드는 유지하고 null은 기존 값을 초기화합니다.
 * @author 목소연
 */
function createMockOnboardingDetailFromUpdateRequest(
  sessionId: string,
  request: OnboardingUpdateRequest,
): OnboardingDetailResponse {
  const currentDetail =
    getStoredOnboardingDetail(sessionId) ?? createMockOnboardingDetail(sessionId);

  return {
    ...currentDetail,
    deposit_budget:
      request.deposit_budget !== undefined
        ? request.deposit_budget
        : currentDetail.deposit_budget,
    monthly_budget:
      request.monthly_budget !== undefined
        ? request.monthly_budget
        : currentDetail.monthly_budget,
    residence_period_months:
      request.residence_period_months !== undefined
        ? request.residence_period_months
        : currentDetail.residence_period_months,
    target_station:
      request.target_station_id !== undefined ||
      request.target_station_name !== undefined
        ? createMockStationFromRequest(
            request.target_station_id,
            request.target_station_name,
          )
        : currentDetail.target_station,
    max_commute_minutes:
      request.max_commute_minutes !== undefined
        ? request.max_commute_minutes
        : currentDetail.max_commute_minutes,
    updated_at: new Date().toISOString(),
  };
}

/**
 * @function createMockStationFromRequest
 *
 * @param {string | null | undefined} stationId - 요청 body의 기준 역 ID입니다.
 * @param {string | null | undefined} stationName - 요청 body의 기준 역 이름입니다.
 * @returns {StationSearchResult | null | undefined} - mock 상세 응답에 사용할 역 정보입니다.
 * @example createMockStationFromRequest("station_0028", "잠실역")
 * @note 요청에 노선 정보가 없으므로 mock 역 목록을 우선 참조합니다.
 * @author 목소연
 */
function createMockStationFromRequest(
  stationId?: string | null,
  stationName?: string | null,
): StationSearchResult | null | undefined {
  if (stationId === null || stationName === null) {
    return null;
  }

  if (!stationId || !stationName) {
    return undefined;
  }

  return (
    MOCK_STATIONS.find((station) => station.station_id === stationId) ?? {
      station_id: stationId,
      station_name: stationName,
      lines: ["2"],
      distance_km: undefined,
    }
  );
}

/**
 * @function getStoredOnboardingDetail
 *
 * @param {string} sessionId - 조회할 비로그인 사용자 세션 ID입니다.
 * @returns {OnboardingDetailResponse | null} - sessionStorage에 저장된 mock 상세값입니다.
 * @example getStoredOnboardingDetail(sessionId)
 * @note 같은 브라우저 세션의 /setup 입력값을 유지하고 기준역 설정 여부를 빠르게 판별합니다.
 * @author 목소연
 */
export function getStoredOnboardingDetail(
  sessionId: string,
): OnboardingDetailResponse | null {
  if (!canUseSessionStorage()) {
    return null;
  }

  const rawDetail = window.sessionStorage.getItem(
    `${STORAGE_ONBOARDING_KEY_PREFIX}${sessionId}`,
  );

  if (!rawDetail) {
    return null;
  }

  return parseMockOnboardingDetail(rawDetail);
}

/**
 * @function setStoredOnboardingDetail
 *
 * @param {OnboardingDetailResponse} detail - 저장할 온보딩 상세 mock입니다.
 * @returns {void}
 * @example setStoredOnboardingDetail(detail)
 * @note /setup 이후 기준역 여부를 다른 페이지에서 재사용할 수 있게 sessionStorage에 저장합니다.
 * @author 목소연
 */
function setStoredOnboardingDetail(detail: OnboardingDetailResponse): void {
  if (!canUseSessionStorage()) {
    return;
  }

  window.sessionStorage.setItem(
    `${STORAGE_ONBOARDING_KEY_PREFIX}${detail.session_id}`,
    JSON.stringify(detail),
  );
}

/**
 * @function parseMockOnboardingDetail
 *
 * @param {string} rawDetail - sessionStorage에 저장된 온보딩 상세 문자열입니다.
 * @returns {OnboardingDetailResponse | null} - 검증된 온보딩 상세값입니다.
 * @example parseMockOnboardingDetail(raw)
 * @note 손상된 개발 mock 값은 무시하고 기본 mock으로 대체할 수 있게 null을 반환합니다.
 * @author 목소연
 */
function parseMockOnboardingDetail(
  rawDetail: string,
): OnboardingDetailResponse | null {
  try {
    const parsedDetail = JSON.parse(
      rawDetail,
    ) as Partial<OnboardingDetailResponse>;

    if (
      typeof parsedDetail.session_id === "string" &&
      typeof parsedDetail.created_at === "string" &&
      typeof parsedDetail.updated_at === "string"
    ) {
      return {
        session_id: parsedDetail.session_id,
        deposit_budget: parsedDetail.deposit_budget,
        monthly_budget: parsedDetail.monthly_budget,
        residence_period_months: parsedDetail.residence_period_months,
        target_station: parsedDetail.target_station,
        max_commute_minutes: parsedDetail.max_commute_minutes,
        created_at: parsedDetail.created_at,
        updated_at: parsedDetail.updated_at,
      };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * @function canUseSessionStorage
 *
 * @returns {boolean} - 현재 환경에서 sessionStorage 접근이 가능한지 여부입니다.
 * @example if (canUseSessionStorage()) { ... }
 * @note SSR 환경과 브라우저 저장소 차단 상황을 방어합니다.
 * @author 목소연
 */
function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && "sessionStorage" in window;
}

/**
 * @function createMockStationSearchResponse
 *
 * @param {string} keyword - 검색어입니다.
 * @returns {StationSearchResponse} - 개발 단계용 지하철 역 검색 응답입니다.
 * @example createMockStationSearchResponse("서울")
 * @note 검색어가 없으면 자주 쓰는 역 목록을 반환해 자동완성 UI를 확인합니다.
 * @author 목소연
 */
function createMockStationSearchResponse(
  keyword: string,
): StationSearchResponse {
  const normalizedKeyword = keyword.trim();
  const stations = normalizedKeyword
    ? MOCK_STATIONS.filter((station) =>
        station.station_name.includes(normalizedKeyword),
      )
    : MOCK_STATIONS;

  return {
    keyword,
    stations,
  };
}
