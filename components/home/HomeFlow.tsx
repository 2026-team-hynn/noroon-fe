"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import BottomSheet from "@/components/common/BottomSheet";
import Button from "@/components/common/Button";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import DesktopMapControls from "@/components/common/DesktopMapControls";
import EggScore from "@/components/common/EggScore";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import ScrollArea from "@/components/common/ScrollArea";
import MenuBar from "@/components/common/MenuBar";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import StationTag from "@/components/common/StationTag";
import TagButton from "@/components/common/TagButton";
import {
  CACHE_CLEAR_REDIRECT_DELAY_MS,
  showCacheClearFeedback,
} from "@/components/common/CacheClearFeedback";
import { TOAST_DURATION_MS } from "@/components/common/Toast";
import { TooltipBubble } from "@/components/common/Tooltip";
import MobileHomeSideMenu from "@/components/home/MobileHomeSideMenu";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import HousingCostEmptyState from "@/components/region-detail/HousingCostEmptyState";
import RentDistributionChart from "@/components/region-detail/RentDistributionChart";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import {
  DEFAULT_MAP_CENTER,
  useMapViewport,
  type MapCenter,
} from "@/providers/MapViewportProvider";
import CompareNoticeToast, { type CompareNoticeReason } from "@/components/common/CompareNoticeToast";
import ErrorIcon from "@/components/common/ErrorIcon";
import IcRight16 from "@/src/assets/icon/ic_right_16.svg";
import { DESKTOP_SIDE_PANEL_WIDTH } from "@/src/lib/map-layout";
import { COLORS } from "@/src/lib/colors";
import { consumeFirstHomeTooltip } from "@/src/lib/first-home-tooltip";
import {
  getOnboardingSetup,
  getStoredOnboardingDetail,
} from "@/src/lib/onboarding";
import {
  createRegionSheetData,
  getHomeMapRegions,
  getRegionAnalysis,
  getRegionDetail,
} from "@/src/lib/regions";
import { MEDIA_QUERIES } from "@/src/lib/responsive";
import {
  getHousingCostLabel,
  orderRentHousingTypesByData,
  RENT_HOUSING_TYPES,
  type RentHousingType,
} from "@/src/lib/housing";
import { createRegionDetailRoute, ROUTES } from "@/src/lib/routes";
import { clearStoredSession, getStoredSession } from "@/src/lib/session";
import {
  getYouthHousingPinPolicies,
  YOUTH_HOUSING_PINS,
  YOUTH_POLICY_SIGUNGU_NAME,
  type YouthHousingPin,
  type YouthPolicy,
} from "@/src/lib/youthHousing";
import type { NaverMapFitBoundsOptions } from "@/src/types/naver-map";
import type { OnboardingDetailResponse } from "@/src/types/onboarding";
import type {
  MapRegionFeature,
  RegionDetailResponse,
  RegionNearbyStation,
} from "@/src/types/region";
import type { HousingCostByHousingType } from "@/src/types/housing";

interface HomeColorStyle extends CSSProperties {
  "--home-bg": string;
  "--home-location-bg": string;
  "--home-location-dot": string;
}

interface HomeFlowProps {
  requestedRegionCode?: string;
  shouldFocusRequestedRegion?: boolean;
}

const COMPARE_LIMIT_TOAST_DURATION_MS = TOAST_DURATION_MS;
const HOME_TOOLTIP_DURATION_MS = 3000;
const CUSTOM_SETUP_EDIT_ROUTE = `${ROUTES.setupEdit}?next=${encodeURIComponent(
  ROUTES.customSettings,
)}`;
const DESKTOP_INITIAL_MAP_PAN_OFFSET_X = -(DESKTOP_SIDE_PANEL_WIDTH / 2);
const DESKTOP_REGION_FOCUS_BOUNDS_OPTIONS: NaverMapFitBoundsOptions = {
  top: 40,
  right: 40,
  bottom: 40,
  left: DESKTOP_SIDE_PANEL_WIDTH + 40,
  maxZoom: 18,
};
const MOBILE_REGION_FOCUS_BOUNDS_OPTIONS: NaverMapFitBoundsOptions = {
  top: 88,
  right: 24,
  bottom: 280,
  left: 24,
  maxZoom: 18,
};
const HOUSING_TYPE_LABEL: Record<string, RentHousingType> = {
  villa: "연립다세대",
  officetel: "오피스텔",
  apartment: "아파트",
};

interface HomeRentDistribution {
  housingType: RentHousingType;
  neighborhoodAverage: number | null;
  cityAverage: number | null;
}

interface HomeRentByHousingState {
  regionCode: string;
  items: HousingCostByHousingType[];
  loaded: boolean;
}

interface HomeRegionDetailState {
  regionCode: string;
  detail: RegionDetailResponse | null;
  setup: OnboardingDetailResponse | null;
}

/**
 * @function useIsDesktopViewport
 *
 * @returns {boolean | null} - desktop viewport 여부입니다. 초기 판별 전에는 null입니다.
 * @example const isDesktopViewport = useIsDesktopViewport()
 * @note /home에서 모바일/데스크탑 지도 인스턴스가 동시에 mount되지 않도록 사용합니다.
 * @author 목소연
 */
function useIsDesktopViewport(): boolean | null {
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean | null>(
    null,
  );

  useEffect(() => {
    const desktopMediaQuery = window.matchMedia(MEDIA_QUERIES.desktop);
    const updateViewport = () => {
      setIsDesktopViewport(desktopMediaQuery.matches);
    };

    updateViewport();
    desktopMediaQuery.addEventListener("change", updateViewport);

    return () => {
      desktopMediaQuery.removeEventListener("change", updateViewport);
    };
  }, []);

  return isDesktopViewport;
}

/**
 * @function createHomeColorStyle
 *
 * @returns {HomeColorStyle} - 홈 화면에서 사용하는 컬러팔레트 CSS variable입니다.
 * @example createHomeColorStyle()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function createHomeColorStyle(): HomeColorStyle {
  return {
    "--home-bg": COLORS.common.white,
    "--home-location-bg": "rgb(255 112 0 / 20%)",
    "--home-location-dot": COLORS.pri[900],
  };
}

/**
 * @function formatCommuteTime
 *
 * @param {number | null} minutes - 분 단위 이동 시간입니다.
 * @returns {string} - Figma 표시 규칙에 맞춘 이동 시간 문구입니다.
 * @example formatCommuteTime(100)
 * @note 해당 목적지의 이동 시간이 없으면 정보 없음으로 표시합니다.
 * @author 목소연
 */
function formatCommuteTime(minutes: number | null): string {
  if (minutes === null || !Number.isFinite(minutes) || minutes < 0) {
    return "정보 없음";
  }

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

function getHomeCommuteDisplay(
  setup: OnboardingDetailResponse | null,
  detail: RegionDetailResponse | null,
) {
  const stationName = setup?.target_station?.station_name?.trim();
  const targetName =
    stationName && !/^상관\s*없음$/.test(stationName) ? stationName : "강남역";
  const commuteStationName = targetName.endsWith("역")
    ? targetName
    : `${targetName}역`;
  const responseStationName = detail?.commute?.target_station_name?.trim();
  const isSameStation =
    Boolean(responseStationName) &&
    responseStationName!.replace(/역$/, "") ===
      commuteStationName.replace(/역$/, "");

  return {
    commuteStationName,
    // 목적지가 확인되지 않은 지도 목록의 시간은 다른 역의 시간일 수 있으므로 쓰지 않습니다.
    commuteMinutes: isSameStation ? (detail?.commute?.minutes ?? null) : null,
  };
}

function useHomeRegionDetail(regionCode: string | undefined) {
  const [state, setState] = useState<HomeRegionDetailState | null>(null);

  useEffect(() => {
    if (!regionCode) return;
    let shouldIgnore = false;
    const sessionId = getStoredSession()?.sessionId;
    const storedSetup = sessionId ? getStoredOnboardingDetail(sessionId) : null;
    const setupRequest = storedSetup
      ? Promise.resolve(storedSetup)
      : sessionId
        ? getOnboardingSetup(sessionId).catch(() => null)
        : Promise.resolve(null);

    void Promise.all([
      getRegionDetail(regionCode, sessionId).catch(() => null),
      setupRequest,
    ]).then(([detail, setup]) => {
      if (!shouldIgnore) setState({ regionCode, detail, setup });
    });

    return () => {
      shouldIgnore = true;
    };
  }, [regionCode]);

  const current = state?.regionCode === regionCode ? state : null;
  return {
    regionDetail: current?.detail ?? null,
    ...getHomeCommuteDisplay(current?.setup ?? null, current?.detail ?? null),
  };
}

/**
 * @function getFiniteNumber
 *
 * @param {number | null | undefined} value - API 또는 mock에서 받은 숫자 값입니다.
 * @param {number} fallback - 값이 없거나 숫자가 아닐 때 사용할 대체값입니다.
 * @returns {number} - 화면 표시와 계산에 사용할 안전한 숫자입니다.
 * @example getFiniteNumber(region.score, 0)
 * @note 백엔드 응답 전환 중 null 값이 그대로 UI에 노출되지 않도록 방어합니다.
 * @author 목소연
 */
function getFiniteNumber(
  value: number | null | undefined,
  fallback: number,
): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * @function getNullableFiniteNumber
 *
 * @param {number | null | undefined} value - API 또는 mock에서 받은 숫자 값입니다.
 * @returns {number | null} - 유효한 숫자 또는 null입니다.
 * @example getNullableFiniteNumber(region.housing_cost.value)
 * @note 월세가 없는 지역을 0만 원으로 표시하지 않기 위해 사용합니다.
 * @author 목소연
 */
function getNullableFiniteNumber(
  value: number | null | undefined,
): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * @component HomeFlow
 *
 * @param {HomeFlowProps} props - 외부 라우트에서 선택 요청한 지역 코드와 지도 focus 여부입니다.
 * @returns {JSX.Element} - 네이버 지도 기반 /home 메인 탐색 화면입니다.
 * @example <HomeFlow requestedRegionCode="1174010700" />
 * @note 현재 위치로 지도 초기화 후 법정동 경계 polygon을 렌더링하고 선택 지역을 바텀시트에 표시합니다.
 * @author 목소연
 */
export default function HomeFlow({
  requestedRegionCode,
  shouldFocusRequestedRegion = false,
}: HomeFlowProps) {
  const router = useRouter();
  const homeColorStyle = useMemo(() => createHomeColorStyle(), []);
  const isDesktopViewport = useIsDesktopViewport();
  const focusedRequestedRegionCodeRef = useRef<string | null>(null);
  const cacheClearRedirectTimerRef = useRef<number | null>(null);
  const {
    center,
    centerUpdateKey,
    currentLocation,
    initializeCurrentLocation,
    isInitialLocationReady,
    moveToMapCenter,
    moveToCurrentLocation,
    updateViewport,
    zoom,
  } = useMapViewport();
  const [regions, setRegions] = useState<MapRegionFeature[]>([]);
  const [selectedMapRegion, setSelectedMapRegion] =
    useState<MapRegionFeature | null>(null);
  const [selectedHousingPin, setSelectedHousingPin] =
    useState<YouthHousingPin | null>(null);
  const [ignoredRequestedRegionCode, setIgnoredRequestedRegionCode] = useState<
    string | null
  >(null);
  const compareItems = useCompareItems((state) => state.items);
  const addStoredCompareItem = useCompareItems((state) => state.addItem);
  const removeCompareItem = useCompareItems((state) => state.removeItem);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [isMobileRegionSheetOpen, setIsMobileRegionSheetOpen] = useState(true);
  const [isMobileSideMenuOpen, setIsMobileSideMenuOpen] = useState(false);
  const [compareLimitToastKey, setCompareLimitToastKey] = useState(0);
  const [compareNoticeReason, setCompareNoticeReason] = useState<CompareNoticeReason>("limit");
  const [isCompareLimitToastVisible, setIsCompareLimitToastVisible] =
    useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const routedSelectedRegion = useMemo(() => {
    if (
      !requestedRegionCode ||
      requestedRegionCode === ignoredRequestedRegionCode
    ) {
      return null;
    }

    return (
      regions.find((region) => region.region_code === requestedRegionCode) ??
      null
    );
  }, [ignoredRequestedRegionCode, regions, requestedRegionCode]);
  const selectedRegion = selectedMapRegion ?? routedSelectedRegion;
  const selectedRegionCode = selectedRegion?.region_code;

  useEffect(() => {
    let shouldIgnore = false;

    const loadMapRegions = async () => {
      const storedSession = getStoredSession();
      const response = await getHomeMapRegions({
        session_id: storedSession?.sessionId,
      });

      if (!shouldIgnore) {
        setRegions(response);
      }
    };

    if (!navigator.geolocation) {
      void loadMapRegions();
      return () => {
        shouldIgnore = true;
      };
    }

    initializeCurrentLocation();
    void loadMapRegions();

    return () => {
      shouldIgnore = true;
    };
  }, [initializeCurrentLocation]);

  useEffect(() => {
    if (isDesktopViewport === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (consumeFirstHomeTooltip(getStoredSession()?.sessionId)) {
        setIsTooltipVisible(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isDesktopViewport]);

  useEffect(() => {
    if (!isTooltipVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsTooltipVisible(false);
    }, HOME_TOOLTIP_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isTooltipVisible]);

  useEffect(
    () => () => {
      if (cacheClearRedirectTimerRef.current !== null) {
        window.clearTimeout(cacheClearRedirectTimerRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!isCompareLimitToastVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsCompareLimitToastVisible(false);
    }, COMPARE_LIMIT_TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isCompareLimitToastVisible, compareLimitToastKey]);

  useEffect(() => {
    if (!shouldFocusRequestedRegion || !routedSelectedRegion) {
      return;
    }

    if (
      focusedRequestedRegionCodeRef.current === routedSelectedRegion.region_code
    ) {
      return;
    }

    focusedRequestedRegionCodeRef.current = routedSelectedRegion.region_code;
    moveToMapCenter({
      lat: routedSelectedRegion.center_lat,
      lng: routedSelectedRegion.center_lng,
    });
  }, [moveToMapCenter, routedSelectedRegion, shouldFocusRequestedRegion]);

  const handleRegionSelect = useCallback((region: MapRegionFeature) => {
    setSelectedMapRegion(region);
    setSelectedHousingPin(null);
    setIsMobileRegionSheetOpen(true);
    setIgnoredRequestedRegionCode(null);
    setIsSidePanelOpen(true);
  }, []);

  const handleHousingPinSelect = useCallback(
    (pin: YouthHousingPin) => {
      setSelectedHousingPin(pin);
      setSelectedMapRegion(null);
      setIgnoredRequestedRegionCode(requestedRegionCode ?? null);
      setIsSidePanelOpen(true);
      moveToMapCenter({ lat: pin.lat, lng: pin.lng });
    },
    [moveToMapCenter, requestedRegionCode],
  );

  const findHousingPinRegion = (pin: YouthHousingPin) =>
    regions.find(
      (region) =>
        region.sigungu_name === YOUTH_POLICY_SIGUNGU_NAME &&
        region.region_name === pin.regionName,
    ) ?? null;

  const goToHousingPinPolicy = (pin: YouthHousingPin) => {
    const region = findHousingPinRegion(pin);

    if (!region) {
      return;
    }

    router.push(
      `${createRegionDetailRoute(region.region_code, "home")}&tab=policy`,
    );
  };

  const selectHousingPinRegion = (pin: YouthHousingPin) => {
    const region = findHousingPinRegion(pin);

    if (region) {
      handleRegionSelect(region);
    }
  };

  const handleMapBackgroundClick = useCallback(() => {
    setSelectedMapRegion(null);
    setIgnoredRequestedRegionCode(requestedRegionCode ?? null);
    setIsMobileRegionSheetOpen(false);
  }, [requestedRegionCode]);

  const handleSidePanelOpenChange = (open: boolean) => {
    setIsSidePanelOpen(open);

    if (!open) {
      setSelectedMapRegion(null);
      setSelectedHousingPin(null);
      setIgnoredRequestedRegionCode(requestedRegionCode ?? null);
    }
  };

  const addCompareItem = () => {
    if (!selectedRegion) {
      return;
    }

    if (useCompareItems.getState().items.some((item) => item.id === selectedRegion.region_code)) {
      setCompareNoticeReason("duplicate");
      setCompareLimitToastKey((key) => key + 1);
      setIsCompareLimitToastVisible(true);
      return;
    }

    const hasAdded = addStoredCompareItem({
      id: selectedRegion.region_code,
      label: selectedRegion.region_name,
    });

    if (!hasAdded) {
      setCompareNoticeReason("limit");
      setCompareLimitToastKey((key) => key + 1);
      setIsCompareLimitToastVisible(true);
    }
  };

  const goToSelectedRegionDetail = () => {
    if (!selectedRegion) {
      return;
    }

    router.push(createRegionDetailRoute(selectedRegion.region_code, "home"));
  };

  const handleMobileMenuRouteClick = (href: string) => {
    setIsMobileSideMenuOpen(false);
    router.push(href);
  };

  const handleMobileCacheClearClick = () => {
    clearStoredSession(false);
    setIsMobileSideMenuOpen(false);
    showCacheClearFeedback();
    if (cacheClearRedirectTimerRef.current !== null) {
      window.clearTimeout(cacheClearRedirectTimerRef.current);
    }
    cacheClearRedirectTimerRef.current = window.setTimeout(() => {
      router.replace(ROUTES.splash);
    }, CACHE_CLEAR_REDIRECT_DELAY_MS);
  };

  return (
    <main
      className="h-dvh overflow-hidden bg-[var(--home-bg)]"
      style={homeColorStyle}
    >
      {isDesktopViewport === null && <HomeMapLoading />}

      {isDesktopViewport === false && (
        <section className="relative h-full w-full">
          <MapLayer
            center={center}
            centerUpdateKey={centerUpdateKey}
            currentLocation={currentLocation}
            focusedRegion={
              shouldFocusRequestedRegion ? routedSelectedRegion : null
            }
            focusBoundsOptions={MOBILE_REGION_FOCUS_BOUNDS_OPTIONS}
            isInitialLocationReady={isInitialLocationReady}
            onBackgroundClick={handleMapBackgroundClick}
            onRegionSelect={handleRegionSelect}
            onViewportChange={updateViewport}
            regions={regions}
            selectedRegionCode={selectedRegionCode}
            zoom={zoom}
          />
          <MobileHomeOverlay
            compareItems={compareItems}
            compareLimitToastKey={compareLimitToastKey}
            compareNoticeReason={compareNoticeReason}
            isCompareLimitToastVisible={isCompareLimitToastVisible}
            isSideMenuOpen={isMobileSideMenuOpen}
            isRegionSheetOpen={isMobileRegionSheetOpen}
            isTooltipVisible={isTooltipVisible}
            onCompareAdd={addCompareItem}
            onCompareClick={() => handleMobileMenuRouteClick(ROUTES.compare)}
            onCurrentLocationClick={moveToCurrentLocation}
            onCustomClick={() =>
              handleMobileMenuRouteClick(CUSTOM_SETUP_EDIT_ROUTE)
            }
            onDetailClick={goToSelectedRegionDetail}
            onMenuClick={() => setIsMobileSideMenuOpen(true)}
            onRankingsClick={() => handleMobileMenuRouteClick(ROUTES.rankings)}
            onRemoveCompareItem={removeCompareItem}
            onSetupEditClick={() =>
              handleMobileMenuRouteClick(ROUTES.setupEdit)
            }
            onSearchClick={() => router.push(ROUTES.search)}
            onSideMenuClose={() => setIsMobileSideMenuOpen(false)}
            onCacheClearClick={handleMobileCacheClearClick}
            onSheetClose={() => setIsMobileRegionSheetOpen(false)}
            selectedRegion={selectedRegion}
          />
        </section>
      )}

      {isDesktopViewport === true && (
        <section className="flex h-full w-full">
          <MenuBar />
          <div data-toast-map-area className="relative min-w-0 flex-1">
            <MapLayer
              center={center}
              centerUpdateKey={centerUpdateKey}
              centerInsetLeft={isSidePanelOpen ? DESKTOP_SIDE_PANEL_WIDTH : 0}
              currentLocation={currentLocation}
              focusedRegion={
                shouldFocusRequestedRegion ? routedSelectedRegion : null
              }
              focusBoundsOptions={DESKTOP_REGION_FOCUS_BOUNDS_OPTIONS}
              housingPins={YOUTH_HOUSING_PINS}
              initialCenter={DEFAULT_MAP_CENTER}
              initialPanOffsetX={DESKTOP_INITIAL_MAP_PAN_OFFSET_X}
              isInitialLocationReady={isInitialLocationReady}
              onHousingPinSelect={handleHousingPinSelect}
              onRegionSelect={handleRegionSelect}
              onViewportChange={updateViewport}
              regions={regions}
              selectedHousingPinId={selectedHousingPin?.id}
              selectedRegionCode={selectedRegionCode}
              zoom={zoom}
            />
            <DesktopMapOverlay
              compareItems={compareItems}
              compareLimitToastKey={compareLimitToastKey}
              compareNoticeReason={compareNoticeReason}
              isCompareLimitToastVisible={isCompareLimitToastVisible}
              isSidePanelOpen={isSidePanelOpen}
              isTooltipVisible={isTooltipVisible}
              onCompareAdd={addCompareItem}
              onCompareClick={() => router.push(ROUTES.compare)}
              onCurrentLocationClick={moveToCurrentLocation}
              onDetailClick={goToSelectedRegionDetail}
              onHousingPolicyClick={goToHousingPinPolicy}
              onHousingRegionClick={selectHousingPinRegion}
              onRemoveCompareItem={removeCompareItem}
              onSearchOpen={() => router.push(ROUTES.search)}
              onSidePanelOpenChange={handleSidePanelOpenChange}
              selectedHousingPin={selectedHousingPin}
              selectedRegion={selectedRegion}
            />
          </div>
        </section>
      )}
    </main>
  );
}

interface MapLayerProps {
  centerInsetLeft?: number;
  center: MapCenter;
  centerUpdateKey: number;
  currentLocation: MapCenter | null;
  focusedRegion?: MapRegionFeature | null;
  focusBoundsOptions?: NaverMapFitBoundsOptions;
  initialCenter?: MapCenter;
  initialPanOffsetX?: number;
  isInitialLocationReady: boolean;
  housingPins?: readonly YouthHousingPin[];
  zoom: number;
  regions: MapRegionFeature[];
  selectedHousingPinId?: string;
  selectedRegionCode?: string;
  onViewportChange: (viewport: { center: MapCenter; zoom: number }) => void;
  onHousingPinSelect?: (pin: YouthHousingPin) => void;
  onRegionSelect: (region: MapRegionFeature) => void;
  onBackgroundClick?: () => void;
}

/**
 * @component MapLayer
 *
 * @param {MapLayerProps} props - 지도 중심, 지역 경계와 선택 이벤트입니다.
 * @returns {JSX.Element} - 네이버 지도와 선택 가능한 지역 chip 레이어입니다.
 * @example <MapLayer center={center} regions={regions} onRegionSelect={selectRegion} />
 * @note polygon overlay는 지도 SDK에서, 지역명 chip은 반응형 UI 레이어에서 담당합니다.
 * @author 목소연
 */
function MapLayer({
  centerInsetLeft = 0,
  onBackgroundClick,
  center,
  centerUpdateKey,
  currentLocation,
  focusedRegion,
  focusBoundsOptions,
  housingPins,
  initialCenter,
  initialPanOffsetX = 0,
  isInitialLocationReady,
  onHousingPinSelect,
  onRegionSelect,
  onViewportChange,
  regions,
  selectedHousingPinId,
  selectedRegionCode,
  zoom,
}: MapLayerProps) {
  if (!isInitialLocationReady) {
    return <HomeMapLoading />;
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <NaverMapCanvas
        center={center}
        centerUpdateKey={centerUpdateKey}
        centerInsetLeft={centerInsetLeft}
        currentLocation={currentLocation}
        focusedRegion={focusedRegion}
        focusBoundsOptions={focusBoundsOptions}
        housingPins={housingPins}
        initialCenter={initialCenter}
        initialPanOffsetX={initialPanOffsetX}
        onBackgroundClick={onBackgroundClick}
        onHousingPinSelect={onHousingPinSelect}
        onRegionSelect={onRegionSelect}
        onViewportChange={onViewportChange}
        regions={regions}
        selectedHousingPinId={selectedHousingPinId}
        selectedRegionCode={selectedRegionCode}
        zoom={zoom}
      />
    </div>
  );
}

/**
 * @component HomeMapLoading
 *
 * @returns {JSX.Element} - 초기 위치 확인 전 표시하는 지도 placeholder입니다.
 * @example <HomeMapLoading />
 * @note 기본 좌표로 지도를 먼저 띄운 뒤 현재 위치로 이동하는 화면 점프를 막기 위한 대기 화면입니다.
 * @author 목소연
 */
function HomeMapLoading() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(220_220_220/0.7)_1px,transparent_1px),linear-gradient(rgb(220_220_220/0.7)_1px,transparent_1px)] bg-[size:40px_40px]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_16%,rgb(255_206_55/0.24),transparent_20%),radial-gradient(circle_at_82%_18%,rgb(127_174_119/0.18),transparent_18%),radial-gradient(circle_at_54%_72%,rgb(88_147_216/0.15),transparent_22%)]" />
    </div>
  );
}

interface MobileHomeOverlayProps {
  isRegionSheetOpen: boolean;
  compareItems: CompareBarItem[];
  compareLimitToastKey: number;
  compareNoticeReason: CompareNoticeReason;
  isCompareLimitToastVisible: boolean;
  isSideMenuOpen: boolean;
  isTooltipVisible: boolean;
  selectedRegion: MapRegionFeature | null;
  onCacheClearClick: () => void;
  onCompareAdd: () => void;
  onCompareClick: () => void;
  onCurrentLocationClick: () => void;
  onCustomClick: () => void;
  onDetailClick: () => void;
  onMenuClick: () => void;
  onRankingsClick: () => void;
  onRemoveCompareItem: (id: string) => void;
  onSearchClick: () => void;
  onSetupEditClick: () => void;
  onSideMenuClose: () => void;
  onSheetClose: () => void;
}

/**
 * @component MobileHomeOverlay
 *
 * @param {MobileHomeOverlayProps} props - 모바일 지도 위 UI 상태와 액션입니다.
 * @returns {JSX.Element} - 모바일 홈 지도 위 GNB, FAB, tooltip, BottomSheet입니다.
 * @example <MobileHomeOverlay selectedRegion={region} />
 * @note 모바일 Status Bar와 하단 브라우저 바는 구현에서 제외합니다.
 * @author 목소연
 */
function MobileHomeOverlay({
  isRegionSheetOpen,
  compareItems,
  compareLimitToastKey,
  compareNoticeReason,
  isCompareLimitToastVisible,
  isSideMenuOpen,
  isTooltipVisible,
  onCacheClearClick,
  onCompareAdd,
  onCompareClick,
  onCurrentLocationClick,
  onCustomClick,
  onDetailClick,
  onMenuClick,
  onRankingsClick,
  onRemoveCompareItem,
  onSearchClick,
  onSetupEditClick,
  onSideMenuClose,
  onSheetClose,
  selectedRegion,
}: MobileHomeOverlayProps) {
  const shouldShowRegionSheet = isRegionSheetOpen && selectedRegion !== null;
  const { commuteStationName, commuteMinutes } = useHomeRegionDetail(
    selectedRegion?.region_code,
  );

  return (
    <>
      <div className="absolute inset-x-0 top-5 z-30">
        <AppHeader
          className="bg-transparent"
          onEggClick={onCustomClick}
          onHomeMenuClick={onMenuClick}
          onHomeSearchClick={onSearchClick}
          variant="home"
        />
        {isTooltipVisible && (
          <TooltipBubble
            className="absolute right-4 top-full z-20 max-w-[calc(100%-32px)]"
            arrowClassName="flex h-[15px] w-[39px] shrink-0 self-end items-end justify-center"
            content="내 취향에 딱 맞는 노른자 동네를 추천 받을 수 있어요!"
          />
        )}
      </div>

      <MobileHomeSideMenu
        isOpen={isSideMenuOpen}
        onCacheClearClick={onCacheClearClick}
        onClose={onSideMenuClose}
        onCompareClick={onCompareClick}
        onCustomClick={onCustomClick}
        onRankingsClick={onRankingsClick}
        onSetupEditClick={onSetupEditClick}
      />

      <div
        className={`pointer-events-none absolute inset-x-4 z-50 flex flex-col items-end gap-2 ${shouldShowRegionSheet ? "bottom-[276px]" : "bottom-6"}`}
      >
        <div className="relative flex h-11 w-full items-center justify-end">

          <FloatingActionButton
            className="pointer-events-auto"
            onClick={onCurrentLocationClick}
            variant="location"
          />
        </div>
        {compareItems.length > 0 && (
          <div className="pointer-events-auto relative w-full">
            {isCompareLimitToastVisible && (
              <CompareNoticeToast
            reason={compareNoticeReason}
                key={compareLimitToastKey}
                className="absolute left-1/2 bottom-[60px] -translate-x-1/2"
              />
            )}
            <CompareBar
              className="max-w-none"
              items={compareItems}
              onCompareClick={onCompareClick}
              onRemoveItem={onRemoveCompareItem}
            />
          </div>
        )}
      </div>

      {shouldShowRegionSheet && selectedRegion && (
        <BottomSheet
          compareButtonLabel="비교함에 담기"
          onClose={onSheetClose}
          onCompareAddClick={onCompareAdd}
          onDetailClick={onDetailClick}
          presentation="contained"
          region={{
            ...createRegionSheetData(selectedRegion),
            destinationLabel: `${commuteStationName}까지`,
            travelTime: formatCommuteTime(commuteMinutes),
          }}
          variant="map"
        />
      )}
    </>
  );
}

interface DesktopMapOverlayProps {
  compareItems: CompareBarItem[];
  compareLimitToastKey: number;
  compareNoticeReason: CompareNoticeReason;
  isCompareLimitToastVisible: boolean;
  isSidePanelOpen: boolean;
  isTooltipVisible: boolean;
  selectedHousingPin: YouthHousingPin | null;
  selectedRegion: MapRegionFeature | null;
  onCompareAdd: () => void;
  onCompareClick: () => void;
  onCurrentLocationClick: () => void;
  onDetailClick: () => void;
  onHousingPolicyClick: (pin: YouthHousingPin) => void;
  onHousingRegionClick: (pin: YouthHousingPin) => void;
  onRemoveCompareItem: (id: string) => void;
  onSearchOpen: () => void;
  onSidePanelOpenChange: (open: boolean) => void;
}

/**
 * @component DesktopMapOverlay
 *
 * @param {DesktopMapOverlayProps} props - 데스크탑 지도 위 UI 상태와 액션입니다.
 * @returns {JSX.Element} - 데스크탑 홈의 검색 도어, CompareBar, FAB, 사이드패널입니다.
 * @example <DesktopMapOverlay selectedRegion={region} />
 * @note 데스크탑은 지도 영역 수평 중앙에 CompareBar가 위치합니다.
 * @author 목소연
 */
function DesktopMapOverlay({
  compareItems,
  compareLimitToastKey,
  compareNoticeReason,
  isCompareLimitToastVisible,
  isSidePanelOpen,
  isTooltipVisible,
  onCompareAdd,
  onCompareClick,
  onCurrentLocationClick,
  onDetailClick,
  onHousingPolicyClick,
  onHousingRegionClick,
  onRemoveCompareItem,
  onSearchOpen,
  onSidePanelOpenChange,
  selectedHousingPin,
  selectedRegion,
}: DesktopMapOverlayProps) {
  return (
    <>
      <SidePanel
        className="absolute inset-y-0 left-0 z-30"
        onOpenChange={onSidePanelOpenChange}
        open={isSidePanelOpen}
      >
        <HomeSidePanelContent
          onCompareAdd={onCompareAdd}
          onDetailClick={onDetailClick}
          onHousingPolicyClick={onHousingPolicyClick}
          onHousingRegionClick={onHousingRegionClick}
          onSearchClick={onSearchOpen}
          selectedHousingPin={selectedHousingPin}
          selectedRegion={selectedRegion}
        />
      </SidePanel>

      {isTooltipVisible && (
        <TooltipBubble
          className="pointer-events-none absolute left-0 top-[160px] z-40"
          content="내 취향에 딱 맞는 노른자 동네를 추천 받을 수 있어요!"
          textClassName="typo-body1-r-15 whitespace-nowrap"
          variant="dark-left"
        />
      )}

      <DesktopMapControls
        compareItems={compareItems}
        isSidePanelOpen={isSidePanelOpen}
        onCompareClick={onCompareClick}
        onRemoveCompareItem={onRemoveCompareItem}
        onCurrentLocationClick={onCurrentLocationClick}
        compareNotice={isCompareLimitToastVisible ? (
          <CompareNoticeToast
            reason={compareNoticeReason}
            key={compareLimitToastKey}
            className="absolute left-1/2 bottom-[60px] -translate-x-1/2"
          />
        ) : null}
      />
    </>
  );
}

interface HomeSidePanelContentProps {
  selectedHousingPin?: YouthHousingPin | null;
  selectedRegion: MapRegionFeature | null;
  onCompareAdd: () => void;
  onDetailClick: () => void;
  onHousingPolicyClick?: (pin: YouthHousingPin) => void;
  onHousingRegionClick?: (pin: YouthHousingPin) => void;
  onSearchClick: () => void;
}

/**
 * @component HomeSidePanelContent
 *
 * @param {HomeSidePanelContentProps} props - 선택 지역과 사이드패널 액션입니다.
 * @returns {JSX.Element} - 홈 데스크탑 사이드패널의 검색바와 지역 요약 정보입니다.
 * @example <HomeSidePanelContent selectedRegion={region} onSearchClick={goToSearch} />
 * @note 선택 지역 상세 API 응답을 우선 사용하고, 없으면 지도 조회 응답으로 표시합니다.
 * @author 목소연
 */
function HomeSidePanelContent({
  onCompareAdd,
  onDetailClick,
  onHousingPolicyClick,
  onHousingRegionClick,
  onSearchClick,
  selectedHousingPin,
  selectedRegion,
}: HomeSidePanelContentProps) {
  return (
    <>
      <div className="w-full shrink-0 bg-white px-4 py-5">
        <Search
          className="max-w-none shrink-0"
          onClick={onSearchClick}
          onSearchClick={onSearchClick}
          placeholder="지역 명, 지하철 역"
          searchButtonLabel="지역 검색으로 이동"
          state="default"
        />
      </div>

      {selectedHousingPin ? (
        <HomeSidePanelHousingInfo
          key={selectedHousingPin.id}
          onPolicyClick={() => onHousingPolicyClick?.(selectedHousingPin)}
          onRegionClick={() => onHousingRegionClick?.(selectedHousingPin)}
          pin={selectedHousingPin}
        />
      ) : selectedRegion ? (
        <HomeSidePanelRegionSummary
          onCompareAdd={onCompareAdd}
          onDetailClick={onDetailClick}
          region={selectedRegion}
        />
      ) : (
        <HomeSidePanelEmpty />
      )}
    </>
  );
}

/**
 * @component HomeSidePanelEmpty
 *
 * @returns {JSX.Element} - 지역 선택 전 사이드패널 빈 상태입니다.
 * @example <HomeSidePanelEmpty />
 * @note Figma empty state 기준으로 안내 문구를 중앙 배치합니다.
 * @author 목소연
 */
function HomeSidePanelEmpty() {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 text-gray-500">
      <ErrorIcon variant="question" />
      <p className="text-center typo-body1-m-15">
        궁금한 동네를 클릭해 정보를 확인해보세요.
      </p>
    </div>
  );
}

interface HomeSidePanelRegionSummaryProps {
  region: MapRegionFeature;
  onCompareAdd: () => void;
  onDetailClick: () => void;
}

/**
 * @component HomeSidePanelRegionSummary
 *
 * @param {HomeSidePanelRegionSummaryProps} props - 선택 지역 정보와 액션입니다.
 * @returns {JSX.Element} - 선택 지역의 일부 상세 정보를 보여주는 사이드패널 본문입니다.
 * @example <HomeSidePanelRegionSummary region={region} />
 * @note 서버 상세 API 연동 전에는 지도 조회 응답으로 확인 가능한 정보 중심으로 표시합니다.
 * @author 목소연
 */
function HomeSidePanelRegionSummary({
  onCompareAdd,
  onDetailClick,
  region,
}: HomeSidePanelRegionSummaryProps) {
  const [housingSelection, setHousingSelection] = useState<{
    regionCode: string;
    housingType: RentHousingType;
  } | null>(null);
  const [rentByHousingState, setRentByHousingState] =
    useState<HomeRentByHousingState | null>(null);
  const { regionDetail, commuteStationName, commuteMinutes } =
    useHomeRegionDetail(region.region_code);
  const currentRentState =
    rentByHousingState?.regionCode === region.region_code
      ? rentByHousingState
      : null;
  const rentByHousingType =
    currentRentState?.items.length
      ? currentRentState.items
      : (regionDetail?.housing_cost_by_housing_type ?? null);
  const regionScore = getFiniteNumber(regionDetail?.score ?? region.score, 0);
  const contractType =
    regionDetail?.housing_cost.contract_type ?? region.housing_cost.contract_type;
  const nearbyStations = regionDetail?.nearby_stations ?? [];
  const rentDistributions = getHomeRentDistributions(rentByHousingType);
  const housingTypes = orderRentHousingTypesByData(
    (housingType) => rentDistributions[housingType].neighborhoodAverage,
  );
  const selectedHousingType =
    housingSelection?.regionCode === region.region_code
      ? housingSelection.housingType
      : housingTypes[0];
  const selectedRentDistribution = rentDistributions[selectedHousingType];
  const showHousingCostEmpty =
    (currentRentState?.loaded || regionDetail !== null) &&
    selectedRentDistribution.neighborhoodAverage === null;

  useEffect(() => {
    let shouldIgnore = false;

    const loadHousingAnalysis = async () => {
      try {
        const response = await getRegionAnalysis({
          region_code: region.region_code,
          category: "housing",
          session_id: getStoredSession()?.sessionId,
        });

        if (!shouldIgnore) {
          setRentByHousingState({
            regionCode: region.region_code,
            items: response.housing_cost_by_housing_type ?? [],
            loaded: true,
          });
        }
      } catch {
        if (!shouldIgnore) {
          setRentByHousingState({
            regionCode: region.region_code,
            items: [],
            loaded: false,
          });
        }
      }
    };

    void loadHousingAnalysis();

    return () => {
      shouldIgnore = true;
    };
  }, [region.region_code]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <ScrollArea
        variant="overlay"
        className="flex-1 px-4 pt-2 pb-5"
        contentClassName="flex flex-col gap-6"
        showScrollbar={false}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="truncate typo-head1-sb-24">
                {regionDetail?.region_name ?? region.region_name}
              </h2>
              <span className="shrink-0 text-gray-900 typo-body1-r-15">
                {regionDetail?.sigungu_name ?? region.sigungu_name}
              </span>
            </div>
            <EggScore
              className="shrink-0"
              score={Math.round(regionScore)}
              variant="desktop"
            />
          </div>

          <div className="flex flex-col gap-1">
            <SidePanelInfoRow label="근처 지하철 역">
              {nearbyStations.length > 0 ? (
                nearbyStations.map((station) => (
                  <div
                    className="flex h-11 shrink-0 items-center justify-end"
                    key={station.station_id}
                  >
                    <NearbyStationPill station={station} />
                  </div>
                ))
              ) : (
                <NearbyStationPill station={null} />
              )}
            </SidePanelInfoRow>
            <SidePanelInfoRow label={`${commuteStationName}까지`}>
              <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black typo-body1-r-15">
                {formatCommuteTime(commuteMinutes)}
              </span>
            </SidePanelInfoRow>
          </div>
        </div>

        <div className="h-px w-full bg-gray-200" />

        <section className="flex flex-col gap-4">
          <h3 className="text-black typo-body1-r-15">
            {getHousingCostLabel(contractType)}
          </h3>
          <div className="flex items-center gap-2">
            {housingTypes.map((housingType) => (
              <TagButton
                aria-pressed={selectedHousingType === housingType}
                appearance="filled"
                key={housingType}
                label={housingType}
                onClick={() =>
                  setHousingSelection({
                    regionCode: region.region_code,
                    housingType,
                  })
                }
                size="l"
                state={selectedHousingType === housingType ? "on" : "off"}
              />
            ))}
          </div>
          {showHousingCostEmpty ? (
            <HousingCostEmptyState
              regionName={regionDetail?.region_name ?? region.region_name}
              variant="light"
            />
          ) : (
            <>
              <div className="flex items-center gap-4 text-black typo-body1-r-15">
                <span className="flex items-center gap-1">
                  <span className="size-3 rounded-full bg-pri-500" />
                  {regionDetail?.region_name ?? region.region_name} 평균
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-3 rounded-full bg-gray-600" />
                  서울시 평균
                </span>
              </div>
              <RentDistributionChart
                cityAverage={selectedRentDistribution.cityAverage}
                contractType={contractType}
                housingType={selectedRentDistribution.housingType}
                neighborhoodAverage={selectedRentDistribution.neighborhoodAverage}
                variant="white"
              />
            </>
          )}
        </section>
      </ScrollArea>

      <div className="flex shrink-0 gap-2 bg-white px-4 pt-3 pb-5">
        <Button
          className="w-[122px]"
          leftIcon={null}
          onClick={onCompareAdd}
          rightIcon={null}
          size="l"
          variant="outline"
        >
          비교함에 담기
        </Button>
        <Button
          className="min-w-0 flex-1"
          leftIcon={null}
          onClick={onDetailClick}
          rightIcon={<IcRight16 aria-hidden="true" className="shrink-0" />}
          size="l"
          variant="pri"
        >
          상세 분석
        </Button>
      </div>
    </div>
  );
}

interface HomeSidePanelHousingInfoProps {
  pin: YouthHousingPin;
  onPolicyClick: () => void;
  onRegionClick: () => void;
}

/**
 * @component HomeSidePanelHousingInfo
 *
 * @param {HomeSidePanelHousingInfoProps} props - 선택한 청년 주택 핀과 액션입니다.
 * @returns {JSX.Element} - 청년 주택 공급 정보를 보여주는 사이드패널 본문입니다.
 * @example <HomeSidePanelHousingInfo pin={pin} />
 * @note 해커톤 시연용 하드코딩 데이터(src/lib/youthHousing.ts)를 사용합니다.
 */
function HomeSidePanelHousingInfo({
  onPolicyClick,
  onRegionClick,
  pin,
}: HomeSidePanelHousingInfoProps) {
  const policies = getYouthHousingPinPolicies(pin);
  const [selectedPolicyId, setSelectedPolicyId] = useState(policies[0].id);
  const policy =
    policies.find((item) => item.id === selectedPolicyId) ?? policies[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <ScrollArea
        variant="overlay"
        className="flex-1 px-4 pt-2 pb-5"
        contentClassName="flex flex-col gap-6"
        showScrollbar={false}
      >
        <div className="flex flex-col gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-pri-900 typo-body3-m-13">청년 주택</span>
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="truncate typo-head1-sb-24">{pin.name}</h2>
              <span className="shrink-0 text-gray-900 typo-body1-r-15">
                {YOUTH_POLICY_SIGUNGU_NAME} {pin.regionName}
              </span>
            </div>
          </div>
          <SidePanelInfoRow label="주소">
            <span className="flex min-h-8 max-w-[260px] items-center rounded bg-gray-100 px-2 py-1 text-right text-black typo-body1-r-15">
              {pin.address}
            </span>
          </SidePanelInfoRow>
          <SidePanelInfoRow label="공급 유형">
            <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black typo-body1-r-15">
              {policy.type}
            </span>
          </SidePanelInfoRow>
        </div>

        <div className="h-px w-full bg-gray-200" />

        <section className="flex flex-col gap-4">
          {policies.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {policies.map((item) => (
                <TagButton
                  aria-pressed={item.id === policy.id}
                  appearance="filled"
                  key={item.id}
                  label={getHousingPolicyTagLabel(item)}
                  onClick={() => setSelectedPolicyId(item.id)}
                  size="l"
                  state={item.id === policy.id ? "on" : "off"}
                />
              ))}
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-black typo-head3-m-18">
              {policy.name}
            </h3>
            {policy.badge && (
              <span className="flex h-7 shrink-0 items-center rounded bg-pri-900 px-2 text-white typo-body3-m-13">
                {policy.badge}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1 rounded-lg bg-pri-50 p-4">
            <span className="text-pri-900 typo-body3-m-13">핵심 혜택</span>
            <p className="text-black typo-body1-m-15">{policy.benefit}</p>
          </div>

          <dl className="flex flex-col gap-3">
            <HousingPolicyInfoRow label="주관">{policy.provider}</HousingPolicyInfoRow>
            <HousingPolicyInfoRow label="자격">{policy.eligibility}</HousingPolicyInfoRow>
            <HousingPolicyInfoRow label="2026 신청">
              {policy.applyPeriod}
            </HousingPolicyInfoRow>
            <HousingPolicyInfoRow label="주기·시기">{policy.cycle}</HousingPolicyInfoRow>
            <HousingPolicyInfoRow label="중복 여부">{policy.overlap}</HousingPolicyInfoRow>
            <HousingPolicyInfoRow label="신청처">{policy.contact}</HousingPolicyInfoRow>
          </dl>
        </section>
      </ScrollArea>

      <div className="flex shrink-0 gap-2 bg-white px-4 pt-3 pb-5">
        <Button
          className="w-[122px]"
          leftIcon={null}
          onClick={onRegionClick}
          rightIcon={null}
          size="l"
          variant="outline"
        >
          동네 보기
        </Button>
        <Button
          className="min-w-0 flex-1"
          leftIcon={null}
          onClick={onPolicyClick}
          rightIcon={<IcRight16 aria-hidden="true" className="shrink-0" />}
          size="l"
          variant="pri"
        >
          {pin.regionName} 지원정책
        </Button>
      </div>
    </div>
  );
}

/** 같은 건물의 민간/공공 공급을 구분하는 짧은 태그 문구입니다. */
function getHousingPolicyTagLabel(policy: YouthPolicy): string {
  if (policy.name.includes("(공공)")) return "공공 재공급";
  if (policy.name.includes("(민간)")) return "민간 임대";

  return policy.type;
}

interface HousingPolicyInfoRowProps {
  label: string;
  children: ReactNode;
}

function HousingPolicyInfoRow({ children, label }: HousingPolicyInfoRowProps) {
  return (
    <div className="flex w-full items-start gap-4">
      <dt className="w-[72px] shrink-0 text-gray-500 typo-body1-r-15">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 break-keep text-black typo-body1-r-15">
        {children}
      </dd>
    </div>
  );
}

interface NearbyStationPillProps {
  station: RegionNearbyStation | null;
}

/**
 * @component NearbyStationPill
 *
 * @param {NearbyStationPillProps} props - 선택 지역 근처 지하철역 정보입니다.
 * @returns {JSX.Element} - 지하철 노선 태그와 역명을 함께 표시하는 pill입니다.
 * @example <NearbyStationPill station={station} />
 * @note 상세 응답에 근처 역이 없으면 정보 없음 상태를 표시합니다.
 * @author 목소연
 */
function NearbyStationPill({ station }: NearbyStationPillProps) {
  if (!station) {
    return (
      <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black typo-body1-r-15">
        정보 없음
      </span>
    );
  }

  return (
    <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black">
      <span className="flex h-[22px] shrink-0 items-center gap-2">
        <span className="flex shrink-0 items-center -space-x-0.5">
          {station.lines.map((line) => (
            <StationTag
              className="[--station-tag-surface:var(--color-gray-100)]"
              key={`${station.station_id}-${line}`}
              line={line}
            />
          ))}
        </span>
        <span className="shrink-0 typo-body1-r-15">{station.station_name}</span>
      </span>
    </span>
  );
}

interface SidePanelInfoRowProps {
  label: string;
  children: ReactNode;
}

/**
 * @component SidePanelInfoRow
 *
 * @param {SidePanelInfoRowProps} props - 정보 행의 라벨과 값 영역입니다.
 * @returns {JSX.Element} - 사이드패널 지역 정보 행입니다.
 * @example <SidePanelInfoRow label="근처 지하철 역">잠실역</SidePanelInfoRow>
 * @note 값 영역은 외부에서 태그나 pill 형태로 조합합니다.
 * @author 목소연
 */
function SidePanelInfoRow({ children, label }: SidePanelInfoRowProps) {
  return (
    <div className="flex w-full items-start justify-between gap-4">
      <span className="flex h-11 shrink-0 items-center text-black typo-body1-r-15">
        {label}
      </span>
      <div className="flex min-h-11 shrink-0 flex-col items-end justify-center">
        {children}
      </div>
    </div>
  );
}

/**
 * @function getHomeRentDistributions
 *
 * @param {HousingCostByHousingType[] | null} rentByHousingType - 유형별 거주비 응답입니다.
 * @returns {Record<RentHousingType, HomeRentDistribution>} - 동네/서울 평균 차트 데이터입니다.
 * @example getHomeRentDistributions(items).오피스텔
 * @note API가 null을 반환하면 다른 유형의 금액으로 대체하지 않습니다.
 * @author 목소연
 */
function getHomeRentDistributions(
  rentByHousingType: HousingCostByHousingType[] | null,
): Record<RentHousingType, HomeRentDistribution> {
  const distributions = RENT_HOUSING_TYPES.reduce(
    (currentDistributions, housingType) => ({
        ...currentDistributions,
        [housingType]: {
          cityAverage: null,
          housingType,
          neighborhoodAverage: null,
        },
      }),
    {} as Record<RentHousingType, HomeRentDistribution>,
  );

  rentByHousingType?.forEach((rentItem) => {
    const housingType = HOUSING_TYPE_LABEL[rentItem.housing_type];

    if (!housingType) {
      return;
    }

    distributions[housingType] = {
      cityAverage: getNullableFiniteNumber(rentItem.seoul_average_value),
      housingType,
      neighborhoodAverage: getNullableFiniteNumber(
        rentItem.average_value,
      ),
    };
  });

  return distributions;
}
