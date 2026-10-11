import type { RouteDetail } from "@/src/types/navigation";

export const ROUTES = {
  splash: "/",
  onboarding: "/onboarding",
  setup: "/setup",
  setupEdit: "/setup/edit",
  home: "/home",
  search: "/search",
  regionDetail: "/regions/[regionId]",
  compare: "/compare",
  rankings: "/rankings",
  customSettings: "/custom/settings",
  customLoading: "/custom/loading",
  customResults: "/custom/results",
} as const;

/** 상세 페이지 진입 시 활성화할 사이드 메뉴입니다. */
export type RegionDetailOrigin = "home" | "ranking" | "recommend" | "compare";

/** 직접 연 상세 URL이나 잘못된 출처는 홈 메뉴로 표시합니다. */
export function getRegionDetailOrigin(value?: string): RegionDetailOrigin {
  if (value === "ranking" || value === "recommend" || value === "compare") {
    return value;
  }

  return "home";
}

/**
 * @function createRegionDetailRoute
 *
 * @param {string} regionId - 상세 페이지로 이동할 법정동 코드입니다.
 * @param {RegionDetailOrigin} origin - 상세에서 유지할 진입 메뉴입니다.
 * @returns {string} - 실제 라우팅에 사용할 지역 상세 경로입니다.
 * @example createRegionDetailRoute("1174010700")
 * @note ROUTES.regionDetail은 동적 라우트 패턴으로 유지하고, 이동 시에는 이 helper를 사용합니다.
 * @author 목소연
 */
export function createRegionDetailRoute(
  regionId: string,
  origin?: RegionDetailOrigin,
): string {
  const route = `/regions/${encodeURIComponent(regionId)}`;
  return origin ? `${route}?from=${origin}` : route;
}

/** 결과에서 홈 지도의 지역을 열 때 진입 메뉴를 유지합니다. */
export function createFocusedRegionRoute(
  regionId: string,
  origin?: RegionDetailOrigin,
): string {
  const route = `${ROUTES.home}?region=${encodeURIComponent(regionId)}&focus=region`;
  return origin ? `${route}&from=${origin}` : route;
}

/** Returns a public, read-only link to a saved recommendation. */
export function createRecommendationShareRoute(requestId: string): string {
  return `/share/recommendations/${encodeURIComponent(requestId)}`;
}

/** Returns a public, read-only link to a saved comparison. */
export function createComparisonShareRoute(comparisonId: string): string {
  return `/share/comparisons/${encodeURIComponent(comparisonId)}`;
}

export const ROUTE_DETAILS: RouteDetail[] = [
  {
    href: ROUTES.onboarding,
    title: "온보딩",
    description: "위치 정보 활용 동의와 서비스 소개를 진행합니다.",
  },
  {
    href: ROUTES.setup,
    title: "초기 설정",
    description: "예산, 자주 가는 지역, 이동 시간 등 탐색 조건을 입력합니다.",
  },
  {
    href: ROUTES.setupEdit,
    title: "내 노른자 동네 조건 수정",
    description: "초기 설정에서 입력한 탐색 조건을 다시 수정합니다.",
  },
  {
    href: ROUTES.home,
    title: "홈",
    description: "지도 기반으로 지역을 탐색하고 선택 지역 정보를 확인합니다.",
  },
  {
    href: ROUTES.regionDetail,
    title: "지역 상세",
    description: "선택한 지역의 카테고리별 상세 분석 정보를 확인합니다.",
  },
  {
    href: ROUTES.customSettings,
    title: "맞춤 동네 설정",
    description: "사용자가 중요하게 보는 조건의 우선순위를 설정합니다.",
  },
  {
    href: ROUTES.customLoading,
    title: "맞춤 동네 로딩",
    description: "맞춤 동네 결과를 계산하는 동안 로딩 화면을 보여줍니다.",
  },
  {
    href: ROUTES.customResults,
    title: "맞춤 동네 결과",
    description: "사용자 조건 기반의 추천 지역 결과를 확인합니다.",
  },
  {
    href: ROUTES.compare,
    title: "지역 비교",
    description: "2~3개 지역을 비교함에 담아 지표를 비교합니다.",
  },
  {
    href: ROUTES.rankings,
    title: "랭킹",
    description: "조건 내 점수 상위 지역 목록을 확인합니다.",
  },
  {
    href: ROUTES.search,
    title: "검색",
    description: "지역 검색과 최근 검색 목록을 확인합니다.",
  },
];
