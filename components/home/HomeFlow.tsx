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
import EggScore from "@/components/common/EggScore";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import MenuBar from "@/components/common/MenuBar";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import StationTag, { type StationLine } from "@/components/common/StationTag";
import TagButton from "@/components/common/TagButton";
import MobileHomeSideMenu from "@/components/home/MobileHomeSideMenu";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import RentDistributionChart from "@/components/region-detail/RentDistributionChart";
import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import IcRight from "@/src/assets/icon/ic_right.svg";
import IcTooltipTail from "@/src/assets/icon/ic_tooltip_tail.svg";
import IcTooltipTailShort from "@/src/assets/icon/ic_tooltip_tail_short.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import {
  DEFAULT_MAP_CENTER,
  useMapViewport,
  type MapCenter,
} from "@/providers/MapViewportProvider";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import { COLORS } from "@/src/lib/colors";
import {
  createRegionSheetData,
  getHomeMapRegions,
  getRegionAnalysis,
} from "@/src/lib/regions";
import { MEDIA_QUERIES } from "@/src/lib/responsive";
import { ROUTES } from "@/src/lib/routes";
import { clearStoredSession, getStoredSession } from "@/src/lib/session";
import type {
  MapRegionFeature,
  RegionRentByHousingType,
} from "@/src/types/region";

interface HomeColorStyle extends CSSProperties {
  "--home-bg": string;
  "--home-tooltip-bg": string;
  "--home-location-bg": string;
  "--home-location-dot": string;
}

interface HomeFlowProps {
  requestedRegionCode?: string;
  shouldFocusRequestedRegion?: boolean;
}

const DEMO_NEARBY_STATION = {
  name: "잠실역",
  lines: ["2", "8"] satisfies StationLine[],
};

const COMPARE_LIMIT_TOAST_DURATION_MS = 3000;
const CUSTOM_SETUP_EDIT_ROUTE = `${ROUTES.setupEdit}?next=${encodeURIComponent(
  ROUTES.customSettings,
)}`;
const DESKTOP_SIDE_PANEL_WIDTH = 436;
const DESKTOP_INITIAL_MAP_PAN_OFFSET_X = -(DESKTOP_SIDE_PANEL_WIDTH / 2);
const HOUSING_TYPES = ["연립다세대", "오피스텔", "아파트"] as const;
const HOUSING_TYPE_LABEL: Record<string, HousingType> = {
  villa: "연립다세대",
  officetel: "오피스텔",
  apartment: "아파트",
};
const SEOUL_AVERAGE_MONTHLY_RENT_BY_HOUSING: Record<HousingType, number> = {
  연립다세대: 67,
  오피스텔: 74,
  아파트: 105,
};
const FALLBACK_RENT_RATIO_BY_HOUSING: Record<HousingType, number> = {
  연립다세대: 1,
  오피스텔: 1.2,
  아파트: 1.65,
};

type HousingType = (typeof HOUSING_TYPES)[number];

interface HomeRentDistribution {
  housingType: HousingType;
  neighborhoodAverage: number;
  cityAverage: number;
}

interface HomeRentByHousingState {
  regionCode: string;
  items: RegionRentByHousingType[];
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
    "--home-tooltip-bg": COLORS.gray[700],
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
 * @note 온보딩 기준 역이 없을 때는 상관없음으로 표시합니다.
 * @author 목소연
 */
function formatCommuteTime(minutes: number | null): string {
  if (minutes === null) {
    return "상관없음";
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
  const [ignoredRequestedRegionCode, setIgnoredRequestedRegionCode] = useState<
    string | null
  >(null);
  const compareItems = useCompareItems((state) => state.items);
  const addStoredCompareItem = useCompareItems((state) => state.addItem);
  const removeCompareItem = useCompareItems((state) => state.removeItem);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [isMobileSideMenuOpen, setIsMobileSideMenuOpen] = useState(false);
  const [isCompareLimitToastVisible, setIsCompareLimitToastVisible] =
    useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(true);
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
    const timer = window.setTimeout(() => {
      setIsTooltipVisible(false);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isCompareLimitToastVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsCompareLimitToastVisible(false);
    }, COMPARE_LIMIT_TOAST_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [isCompareLimitToastVisible]);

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
    setIgnoredRequestedRegionCode(null);
    setIsSidePanelOpen(true);
  }, []);

  const handleSidePanelOpenChange = (open: boolean) => {
    setIsSidePanelOpen(open);

    if (!open) {
      setSelectedMapRegion(null);
      setIgnoredRequestedRegionCode(requestedRegionCode ?? null);
    }
  };

  const addCompareItem = () => {
    if (!selectedRegion) {
      return;
    }

    const hasAdded = addStoredCompareItem({
      id: selectedRegion.region_code,
      label: selectedRegion.region_name,
    });

    if (!hasAdded) {
      setIsCompareLimitToastVisible(true);
    }
  };

  const goToSelectedRegionDetail = () => {
    if (!selectedRegion) {
      return;
    }

    router.push(`/regions/${selectedRegion.region_code}`);
  };

  const handleMobileMenuRouteClick = (href: string) => {
    setIsMobileSideMenuOpen(false);
    router.push(href);
  };

  const handleMobileCacheClearClick = () => {
    clearStoredSession();
    setIsMobileSideMenuOpen(false);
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
            isInitialLocationReady={isInitialLocationReady}
            onRegionSelect={handleRegionSelect}
            onViewportChange={updateViewport}
            regions={regions}
            selectedRegionCode={selectedRegionCode}
            zoom={zoom}
          />
          <MobileHomeOverlay
            compareItems={compareItems}
            isCompareLimitToastVisible={isCompareLimitToastVisible}
            isSideMenuOpen={isMobileSideMenuOpen}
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
            onSheetClose={() => {
              setSelectedMapRegion(null);
              setIgnoredRequestedRegionCode(requestedRegionCode ?? null);
            }}
            selectedRegion={selectedRegion}
          />
        </section>
      )}

      {isDesktopViewport === true && (
        <section className="flex h-full w-full">
          <MenuBar />
          <div className="relative min-w-0 flex-1">
            <MapLayer
              center={center}
              centerUpdateKey={centerUpdateKey}
              currentLocation={currentLocation}
              initialCenter={DEFAULT_MAP_CENTER}
              initialPanOffsetX={DESKTOP_INITIAL_MAP_PAN_OFFSET_X}
              isInitialLocationReady={isInitialLocationReady}
              onRegionSelect={handleRegionSelect}
              onViewportChange={updateViewport}
              regions={regions}
              selectedRegionCode={selectedRegionCode}
              zoom={zoom}
            />
            <DesktopMapOverlay
              compareItems={compareItems}
              isCompareLimitToastVisible={isCompareLimitToastVisible}
              isSidePanelOpen={isSidePanelOpen}
              isTooltipVisible={isTooltipVisible}
              onCompareAdd={addCompareItem}
              onCompareClick={() => router.push(ROUTES.compare)}
              onCurrentLocationClick={moveToCurrentLocation}
              onDetailClick={goToSelectedRegionDetail}
              onRemoveCompareItem={removeCompareItem}
              onSearchOpen={() => router.push(ROUTES.search)}
              onSidePanelOpenChange={handleSidePanelOpenChange}
              selectedRegion={selectedRegion}
            />
          </div>
        </section>
      )}
    </main>
  );
}

interface MapLayerProps {
  center: MapCenter;
  centerUpdateKey: number;
  currentLocation: MapCenter | null;
  initialCenter?: MapCenter;
  initialPanOffsetX?: number;
  isInitialLocationReady: boolean;
  zoom: number;
  regions: MapRegionFeature[];
  selectedRegionCode?: string;
  onViewportChange: (viewport: { center: MapCenter; zoom: number }) => void;
  onRegionSelect: (region: MapRegionFeature) => void;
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
  center,
  centerUpdateKey,
  currentLocation,
  initialCenter,
  initialPanOffsetX = 0,
  isInitialLocationReady,
  onRegionSelect,
  onViewportChange,
  regions,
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
        currentLocation={currentLocation}
        initialCenter={initialCenter}
        initialPanOffsetX={initialPanOffsetX}
        onRegionSelect={onRegionSelect}
        onViewportChange={onViewportChange}
        regions={regions}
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
  compareItems: CompareBarItem[];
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
  compareItems,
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

      {isTooltipVisible && (
        <div className="absolute right-4 top-[100px] z-20 w-fit max-w-[calc(100%-32px)] animate-[setup-direct-input-tooltip_1.4s_ease-in-out_infinite] rounded-lg bg-[var(--home-tooltip-bg)] px-5 py-4 text-white typo-body3-r-13">
          내 취향에 딱 맞는 노른자 동네를 추천 받을 수 있어요!
          <IcTooltipTailShort
            aria-hidden="true"
            className="absolute -top-[15px] right-0 h-[15px] w-[39px]"
            height={15}
            width={39}
          />
        </div>
      )}

      <FloatingActionButton
        className="absolute right-4 bottom-6 z-30"
        onClick={onCurrentLocationClick}
        variant="location"
      />

      {selectedRegion ? (
        <>
          <div className="absolute left-1/2 bottom-[276px] z-50 w-[328px] max-w-[calc(100%-32px)] -translate-x-1/2">
            {isCompareLimitToastVisible && (
              <CompareLimitToast className="absolute left-1/2 bottom-[55px] -translate-x-1/2" />
            )}
            <CompareBar
              items={compareItems}
              onCompareClick={onCompareClick}
              onRemoveItem={onRemoveCompareItem}
            />
          </div>
          <BottomSheet
            compareButtonLabel="비교함에 담기"
            onClose={onSheetClose}
            onCompareAddClick={onCompareAdd}
            onDetailClick={onDetailClick}
            presentation="contained"
            region={createRegionSheetData(selectedRegion)}
            variant="map"
          />
        </>
      ) : (
        <div className="absolute left-1/2 bottom-6 z-30 w-[328px] max-w-[calc(100%-32px)] -translate-x-1/2">
          {isCompareLimitToastVisible && (
            <CompareLimitToast className="absolute left-1/2 bottom-[55px] -translate-x-1/2" />
          )}
          <CompareBar
            items={compareItems}
            onCompareClick={onCompareClick}
            onRemoveItem={onRemoveCompareItem}
          />
        </div>
      )}
    </>
  );
}

interface DesktopMapOverlayProps {
  compareItems: CompareBarItem[];
  isCompareLimitToastVisible: boolean;
  isSidePanelOpen: boolean;
  isTooltipVisible: boolean;
  selectedRegion: MapRegionFeature | null;
  onCompareAdd: () => void;
  onCompareClick: () => void;
  onCurrentLocationClick: () => void;
  onDetailClick: () => void;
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
  isCompareLimitToastVisible,
  isSidePanelOpen,
  isTooltipVisible,
  onCompareAdd,
  onCompareClick,
  onCurrentLocationClick,
  onDetailClick,
  onRemoveCompareItem,
  onSearchOpen,
  onSidePanelOpenChange,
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
          onSearchClick={onSearchOpen}
          selectedRegion={selectedRegion}
        />
      </SidePanel>

      {isTooltipVisible && (
        <div className="pointer-events-none absolute left-0 top-[160px] z-40 flex animate-[setup-direct-input-tooltip_1.4s_ease-in-out_infinite] items-center">
          <IcTooltipTail
            aria-hidden="true"
            className="-mr-px h-[13px] w-[15px] -rotate-90 text-[var(--home-tooltip-bg)]"
            height={13}
            width={15}
          />
          <div className="flex items-center gap-1 rounded-lg bg-[var(--home-tooltip-bg)] p-3 text-white typo-body1-r-15">
            <IcEgg
              aria-hidden="true"
              className="size-6 shrink-0"
              height={24}
              width={24}
            />
            <span className="whitespace-nowrap">
              내 취향에 딱 맞는 노른자 동네를 추천 받을 수 있어요!
            </span>
          </div>
        </div>
      )}

      <FloatingActionButton
        className="absolute right-5 bottom-11 z-30"
        onClick={onCurrentLocationClick}
        variant="location"
      />

      <div
        className={`absolute bottom-10 z-30 w-[328px] -translate-x-1/2 transition-[left] duration-300 ease-out ${
          isSidePanelOpen ? "left-[calc(50%+218px)]" : "left-1/2"
        }`}
      >
        {isCompareLimitToastVisible && (
          <CompareLimitToast className="absolute left-1/2 bottom-[55px] -translate-x-1/2" />
        )}
        <CompareBar
          className="max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_4px_rgb(0_0_0/10%)]"
          items={compareItems}
          onCompareClick={onCompareClick}
          onRemoveItem={onRemoveCompareItem}
        />
      </div>
    </>
  );
}

interface CompareLimitToastProps {
  className?: string;
}

/**
 * @component CompareLimitToast
 *
 * @param {CompareLimitToastProps} props - 토스트 위치 조정을 위한 className입니다.
 * @returns {JSX.Element} - 비교함 최대 개수 초과 안내 토스트입니다.
 * @example <CompareLimitToast />
 * @note CompareBar보다 3px 위에 잠시 표시되는 홈 전용 안내입니다.
 * @author 목소연
 */
function CompareLimitToast({ className = "" }: CompareLimitToastProps) {
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none z-50 flex w-max items-center justify-center gap-1 rounded-lg bg-white px-10 py-3 text-gray-700 shadow-[0_0_10px_rgb(0_0_0/10%)] typo-body1-m-15 ${className}`}
      role="status"
    >
      <span className="flex size-4 shrink-0 items-center justify-center">
        <IcX
          aria-hidden="true"
          className="size-3 text-red-500"
          height={12}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.2}
          width={12}
        />
      </span>
      <span className="whitespace-nowrap">최대 3개까지만 비교 가능해요</span>
    </div>
  );
}

interface HomeSidePanelContentProps {
  selectedRegion: MapRegionFeature | null;
  onCompareAdd: () => void;
  onDetailClick: () => void;
  onSearchClick: () => void;
}

/**
 * @component HomeSidePanelContent
 *
 * @param {HomeSidePanelContentProps} props - 선택 지역과 사이드패널 액션입니다.
 * @returns {JSX.Element} - 홈 데스크탑 사이드패널의 검색바와 지역 요약 정보입니다.
 * @example <HomeSidePanelContent selectedRegion={region} onSearchClick={goToSearch} />
 * @note 지역 상세 API 연결 전까지 지도 조회 응답과 데모 역 정보를 함께 표시합니다.
 * @author 목소연
 */
function HomeSidePanelContent({
  onCompareAdd,
  onDetailClick,
  onSearchClick,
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

      {selectedRegion ? (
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
      <IcErrorQuestion
        aria-hidden="true"
        className="size-[100px] shrink-0"
        height={100}
        width={100}
      />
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
  const [selectedHousingType, setSelectedHousingType] =
    useState<HousingType>("연립다세대");
  const [rentByHousingState, setRentByHousingState] =
    useState<HomeRentByHousingState | null>(null);
  const rentByHousingType =
    rentByHousingState?.regionCode === region.region_code
      ? rentByHousingState.items
      : null;
  const rentDistributions = getHomeRentDistributions(region, rentByHousingType);
  const selectedRentDistribution = rentDistributions[selectedHousingType];

  useEffect(() => {
    let shouldIgnore = false;

    const loadHousingAnalysis = async () => {
      try {
        const response = await getRegionAnalysis({
          region_code: region.region_code,
          category: "housing",
        });

        if (!shouldIgnore) {
          setRentByHousingState({
            regionCode: region.region_code,
            items: response.rent_by_housing_type ?? [],
          });
        }
      } catch {
        if (!shouldIgnore) {
          setRentByHousingState({
            regionCode: region.region_code,
            items: [],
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
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 pt-2 pb-5">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <h2 className="truncate typo-head1-sb-24">
                {region.region_name}
              </h2>
              <span className="shrink-0 text-gray-900 typo-body1-r-15">
                {region.sigungu_name}
              </span>
            </div>
            <EggScore className="shrink-0" score={Math.round(region.score)} />
          </div>

          <div className="flex flex-col gap-1">
            <SidePanelInfoRow label="근처 지하철 역">
              <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black">
                <span className="flex h-[22px] w-[93px] shrink-0 items-center gap-2">
                  <span className="flex shrink-0 items-center">
                    {DEMO_NEARBY_STATION.lines.map((line, index) => (
                      <StationTag
                        className={`border-[1.5px] border-gray-100 ${
                          index === 0 ? "-mr-0.5" : ""
                        }`}
                        key={line}
                        line={line}
                      />
                    ))}
                  </span>
                  <span className="shrink-0 typo-body1-r-15">
                    {DEMO_NEARBY_STATION.name}
                  </span>
                </span>
              </span>
            </SidePanelInfoRow>
            <SidePanelInfoRow label="강남역까지">
              <span className="flex h-8 items-center justify-center rounded bg-gray-100 px-2 py-1 text-black typo-body1-r-15">
                {formatCommuteTime(region.commute_minutes)}
              </span>
            </SidePanelInfoRow>
          </div>
        </div>

        <div className="h-px w-full bg-gray-200" />

        <section className="flex flex-col gap-4">
          <h3 className="text-black typo-body1-r-15">평균 월세</h3>
          <div className="flex items-center gap-2">
            {HOUSING_TYPES.map((housingType) => (
              <TagButton
                aria-pressed={selectedHousingType === housingType}
                className="h-8"
                key={housingType}
                label={housingType}
                onClick={() => setSelectedHousingType(housingType)}
                size="s"
                state={selectedHousingType === housingType ? "on" : "off"}
              />
            ))}
          </div>
          <div className="flex items-center gap-4 text-black typo-caption1-r-11">
            <span className="flex items-center gap-1">
              <span className="size-3 rounded-full bg-pri-500" />
              {region.region_name} 평균
            </span>
            <span className="flex items-center gap-1">
              <span className="size-3 rounded-full bg-gray-600" />
              서울시 평균
            </span>
          </div>
          <RentDistributionChart
            cityAverage={selectedRentDistribution.cityAverage}
            housingType={selectedRentDistribution.housingType}
            neighborhoodAverage={selectedRentDistribution.neighborhoodAverage}
            variant="white"
          />
        </section>
      </div>

      <div className="flex shrink-0 gap-2 bg-white px-4 pt-3 pb-10">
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
          rightIcon={
            <IcRight
              aria-hidden="true"
              className="size-4"
              height={16}
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.2}
              width={16}
            />
          }
          size="l"
          variant="pri"
        >
          상세 분석
        </Button>
      </div>
    </div>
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
    <div className="flex w-full items-center justify-between gap-4">
      <span className="text-black typo-body1-r-15">{label}</span>
      <div className="flex h-11 shrink-0 items-center justify-end">
        {children}
      </div>
    </div>
  );
}

/**
 * @function getHomeRentDistributions
 *
 * @param {MapRegionFeature} region - 선택된 지도 지역 데이터입니다.
 * @param {RegionRentByHousingType[] | null} rentByHousingType - housing analysis API의 주거 유형별 월세입니다.
 * @returns {Record<HousingType, HomeRentDistribution>} - 주거 유형별 동네/서울 평균 월세 차트 데이터입니다.
 * @example getHomeRentDistributions(region, rentByHousingType).오피스텔
 * @note /regions/{region_code}/analysis?category=housing 응답을 우선 사용하고, 없으면 지도 월세 평균 기반 데모값을 사용합니다.
 * @author 목소연
 */
function getHomeRentDistributions(
  region: MapRegionFeature,
  rentByHousingType: RegionRentByHousingType[] | null,
): Record<HousingType, HomeRentDistribution> {
  const distributions = HOUSING_TYPES.reduce(
    (currentDistributions, housingType) => {
      const fallbackNeighborhoodAverage = Math.round(
        region.average_monthly_rent *
          FALLBACK_RENT_RATIO_BY_HOUSING[housingType],
      );

      return {
        ...currentDistributions,
        [housingType]: {
          cityAverage: SEOUL_AVERAGE_MONTHLY_RENT_BY_HOUSING[housingType],
          housingType,
          neighborhoodAverage: fallbackNeighborhoodAverage,
        },
      };
    },
    {} as Record<HousingType, HomeRentDistribution>,
  );

  rentByHousingType?.forEach((rentItem) => {
    const housingType = HOUSING_TYPE_LABEL[rentItem.housing_type];

    if (!housingType) {
      return;
    }

    distributions[housingType] = {
      cityAverage: rentItem.seoul_average_monthly_rent,
      housingType,
      neighborhoodAverage: rentItem.average_monthly_rent,
    };
  });

  return distributions;
}
