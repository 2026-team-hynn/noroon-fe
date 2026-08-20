"use client";

import {
  useCallback,
  useEffect,
  useMemo,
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
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import IcEgg from "@/src/assets/icon/ic_egg.svg";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import IcRight from "@/src/assets/icon/ic_right.svg";
import IcTooltipTail from "@/src/assets/icon/ic_tooltip_tail.svg";
import IcTooltipTailShort from "@/src/assets/icon/ic_tooltip_tail_short.svg";
import IcX from "@/src/assets/icon/ic_x.svg";
import { COLORS } from "@/src/lib/colors";
import { createRegionSheetData, getHomeMapRegions } from "@/src/lib/regions";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { MapRegionFeature } from "@/src/types/region";

interface MapCenter {
  lat: number;
  lng: number;
}

interface HomeColorStyle extends CSSProperties {
  "--home-bg": string;
  "--home-tooltip-bg": string;
  "--home-location-bg": string;
  "--home-location-dot": string;
}

const DEFAULT_CENTER: MapCenter = {
  lat: 37.5459,
  lng: 127.1368,
};

const DEMO_NEARBY_STATION = {
  name: "잠실역",
  lines: ["2", "8"] satisfies StationLine[],
};

const SEOUL_AVERAGE_MONTHLY_RENT = 67;
const COMPARE_LIMIT_TOAST_DURATION_MS = 3000;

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
 * @returns {JSX.Element} - 네이버 지도 기반 /home 메인 탐색 화면입니다.
 * @example <HomeFlow />
 * @note 현재 위치로 지도 초기화 후 법정동 경계 polygon을 렌더링하고 선택 지역을 바텀시트에 표시합니다.
 * @author 목소연
 */
export default function HomeFlow() {
  const router = useRouter();
  const homeColorStyle = useMemo(() => createHomeColorStyle(), []);
  const [center, setCenter] = useState<MapCenter>(DEFAULT_CENTER);
  const [currentLocation, setCurrentLocation] = useState<MapCenter | null>(
    null,
  );
  const [regions, setRegions] = useState<MapRegionFeature[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<MapRegionFeature | null>(
    null,
  );
  const [compareItems, setCompareItems] = useState<CompareBarItem[]>([]);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [isCompareLimitToastVisible, setIsCompareLimitToastVisible] =
    useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(true);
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

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setCenter(nextCenter);
        setCurrentLocation(nextCenter);
        void loadMapRegions();
      },
      () => {
        setCurrentLocation(null);
        void loadMapRegions();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 60000,
        timeout: 5000,
      },
    );

    return () => {
      shouldIgnore = true;
    };
  }, []);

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

  const handleRegionSelect = useCallback((region: MapRegionFeature) => {
    setSelectedRegion(region);
    setIsSidePanelOpen(true);
  }, []);

  const handleSidePanelOpenChange = (open: boolean) => {
    setIsSidePanelOpen(open);

    if (!open) {
      setSelectedRegion(null);
    }
  };

  const moveToCurrentLocation = () => {
    if (!navigator.geolocation) {
      setCenter(DEFAULT_CENTER);
      setCurrentLocation(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setCenter(nextCenter);
        setCurrentLocation(nextCenter);
      },
      () => {
        setCenter(DEFAULT_CENTER);
        setCurrentLocation(null);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000,
      },
    );
  };

  const addCompareItem = () => {
    if (!selectedRegion) {
      return;
    }

    setCompareItems((currentItems) => {
      if (currentItems.some((item) => item.id === selectedRegion.region_code)) {
        return currentItems;
      }

      if (currentItems.length >= 3) {
        setIsCompareLimitToastVisible(true);
        return currentItems;
      }

      return [
        ...currentItems,
        {
          id: selectedRegion.region_code,
          label: selectedRegion.region_name,
        },
      ];
    });
  };

  const removeCompareItem = (id: string) => {
    setCompareItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    );
  };

  const goToSelectedRegionDetail = () => {
    if (!selectedRegion) {
      return;
    }

    router.push(`/regions/${selectedRegion.region_code}`);
  };

  return (
    <main
      className="h-dvh overflow-hidden bg-[var(--home-bg)]"
      style={homeColorStyle}
    >
      <section className="relative h-full w-full desktop:hidden">
        <MapLayer
          center={center}
          currentLocation={currentLocation}
          onRegionSelect={handleRegionSelect}
          regions={regions}
          selectedRegionCode={selectedRegionCode}
        />
        <MobileHomeOverlay
          compareItems={compareItems}
          isCompareLimitToastVisible={isCompareLimitToastVisible}
          isTooltipVisible={isTooltipVisible}
          onCompareAdd={addCompareItem}
          onCompareClick={() => router.push(ROUTES.compare)}
          onCurrentLocationClick={moveToCurrentLocation}
          onDetailClick={goToSelectedRegionDetail}
          onRemoveCompareItem={removeCompareItem}
          onSearchClick={() => router.push(ROUTES.search)}
          onSheetClose={() => setSelectedRegion(null)}
          selectedRegion={selectedRegion}
        />
      </section>

      <section className="hidden h-full w-full desktop:flex">
        <MenuBar />
        <div className="relative min-w-0 flex-1">
          <MapLayer
            center={center}
            currentLocation={currentLocation}
            onRegionSelect={handleRegionSelect}
            regions={regions}
            selectedRegionCode={selectedRegionCode}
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
    </main>
  );
}

interface MapLayerProps {
  center: MapCenter;
  currentLocation: MapCenter | null;
  regions: MapRegionFeature[];
  selectedRegionCode?: string;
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
  currentLocation,
  onRegionSelect,
  regions,
  selectedRegionCode,
}: MapLayerProps) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <NaverMapCanvas
        center={center}
        currentLocation={currentLocation}
        onRegionSelect={onRegionSelect}
        regions={regions}
        selectedRegionCode={selectedRegionCode}
      />
    </div>
  );
}

interface MobileHomeOverlayProps {
  compareItems: CompareBarItem[];
  isCompareLimitToastVisible: boolean;
  isTooltipVisible: boolean;
  selectedRegion: MapRegionFeature | null;
  onCompareAdd: () => void;
  onCompareClick: () => void;
  onCurrentLocationClick: () => void;
  onDetailClick: () => void;
  onRemoveCompareItem: (id: string) => void;
  onSearchClick: () => void;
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
  isTooltipVisible,
  onCompareAdd,
  onCompareClick,
  onCurrentLocationClick,
  onDetailClick,
  onRemoveCompareItem,
  onSearchClick,
  onSheetClose,
  selectedRegion,
}: MobileHomeOverlayProps) {
  return (
    <>
      <div className="absolute inset-x-0 top-5 z-30">
        <AppHeader
          className="bg-transparent"
          onHomeSearchClick={onSearchClick}
          variant="home"
        />
      </div>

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
            <button
              className="flex h-8 items-center justify-center rounded-[44px] bg-gray-600 px-3 py-2 text-white typo-body1-r-15"
              type="button"
            >
              연립다세대
            </button>
            <button
              className="flex h-8 items-center justify-center rounded-[44px] bg-gray-100 px-3 py-2 text-black typo-body1-r-15"
              type="button"
            >
              오피스텔
            </button>
            <button
              className="flex h-8 items-center justify-center rounded-[44px] bg-gray-100 px-3 py-2 text-black typo-body1-r-15"
              type="button"
            >
              아파트
            </button>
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
          <AverageRentPreviewChart
            regionAverage={region.average_monthly_rent}
            seoulAverage={SEOUL_AVERAGE_MONTHLY_RENT}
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

interface AverageRentPreviewChartProps {
  regionAverage: number;
  seoulAverage: number;
}

/**
 * @component AverageRentPreviewChart
 *
 * @param {AverageRentPreviewChartProps} props - 지역 평균과 서울시 평균 월세입니다.
 * @returns {JSX.Element} - 평균 월세 비교를 위한 미리보기 차트입니다.
 * @example <AverageRentPreviewChart regionAverage={56} seoulAverage={67} />
 * @note 실제 분포 데이터가 연결되기 전까지는 디자인 확인용 preview chart를 표시합니다.
 * @author 목소연
 */
function AverageRentPreviewChart({
  regionAverage,
  seoulAverage,
}: AverageRentPreviewChartProps) {
  return (
    <div className="relative h-[184px] overflow-hidden rounded-xl bg-gray-100 p-3">
      <div className="absolute inset-x-5 top-[52px] h-px bg-gray-200" />
      <div className="absolute inset-x-5 top-[102px] h-px bg-gray-200" />
      <div className="absolute inset-x-5 bottom-8 h-px bg-gray-200" />

      <div className="absolute bottom-8 left-[34px] h-[82px] w-[150px] rounded-t-full border-t-2 border-pri-500 bg-[linear-gradient(180deg,rgba(255,194,5,0.35)_0%,rgba(255,194,5,0)_78%)]" />
      <div className="absolute bottom-8 right-[42px] h-[108px] w-[136px] rounded-t-full border-t-2 border-dashed border-gray-500 bg-[linear-gradient(180deg,rgba(112,112,112,0.12)_0%,rgba(112,112,112,0)_80%)]" />

      <div className="absolute left-[72px] top-[54px] rounded-md bg-pri-500 px-2 py-1 text-gray-900 typo-caption1-r-11">
        {regionAverage}만 원
      </div>
      <div className="absolute right-[54px] top-[26px] rounded-md bg-gray-700 px-2 py-1 text-white typo-caption1-r-11">
        {seoulAverage}만 원
      </div>
    </div>
  );
}
