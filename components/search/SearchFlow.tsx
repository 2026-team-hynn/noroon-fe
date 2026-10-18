"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import type { CompareBarItem } from "@/components/common/CompareBar";
import DesktopMapControls from "@/components/common/DesktopMapControls";
import ScrollArea from "@/components/common/ScrollArea";
import MenuBar from "@/components/common/MenuBar";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import TabBar, { type TabBarItem } from "@/components/common/TabBar";
import { DESKTOP_SIDE_PANEL_WIDTH } from "@/src/lib/map-layout";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import {
  useMapViewport,
  type MapCenter,
} from "@/providers/MapViewportProvider";
import { COLORS } from "@/src/lib/colors";
import { getStoredOnboardingDetail } from "@/src/lib/onboarding";
import { getHomeMapRegions } from "@/src/lib/regions";
import { createFocusedRegionRoute, ROUTES } from "@/src/lib/routes";
import {
  getRecentRegionKeywords,
  getTrendingRegions,
  saveRecentRegionKeyword,
  saveRegionSearchClick,
  searchRegions,
} from "@/src/lib/search";
import { getStoredSession } from "@/src/lib/session";
import type { MapRegionFeature } from "@/src/types/region";
import type {
  RecentRegionKeyword,
  RegionSearchItem,
  RegionSearchRequest,
  RegionSearchSort,
  TrendingRegionItem,
} from "@/src/types/search";

interface SearchPageColorStyle extends CSSProperties {
  "--search-page-bg": string;
  "--search-page-text": string;
  "--search-page-muted": string;
  "--search-page-chip-border": string;
  "--search-page-chip-bg": string;
  "--search-page-rank-primary": string;
  "--search-page-rank-secondary": string;
}

const SEARCH_SORT_TABS: TabBarItem[] = [
  {
    label: "현위치순",
    value: "distance",
  },
  {
    label: "거주비순",
    value: "housing_cost",
  },
  {
    label: "기준 역순",
    value: "target_station_distance",
  },
];

/**
 * @function joinClassNames
 *
 * @param {Array<string | false | null | undefined>} classNames - 병합할 className 목록입니다.
 * @returns {string} - falsy 값을 제거하고 공백으로 병합한 className 문자열입니다.
 * @example joinClassNames("flex", condition && "hidden")
 * @note 외부 유틸 의존성 없이 Tailwind className을 조합하기 위한 내부 헬퍼입니다.
 * @author 목소연
 */
function joinClassNames(
  ...classNames: Array<string | false | null | undefined>
): string {
  return classNames.filter(Boolean).join(" ");
}

/**
 * @function createSearchPageColorStyle
 *
 * @returns {SearchPageColorStyle} - 검색 페이지에서 사용하는 컬러팔레트 CSS variable입니다.
 * @example createSearchPageColorStyle()
 * @note 색상값은 src/lib/colors.ts의 COLORS 상수를 기준으로 관리합니다.
 * @author 목소연
 */
function createSearchPageColorStyle(): SearchPageColorStyle {
  return {
    "--search-page-bg": COLORS.common.white,
    "--search-page-text": COLORS.common.black,
    "--search-page-muted": COLORS.gray[500],
    "--search-page-chip-border": COLORS.gray[200],
    "--search-page-chip-bg": COLORS.common.white,
    "--search-page-rank-primary": COLORS.pri[600],
    "--search-page-rank-secondary": COLORS.secon[700],
  };
}

/**
 * @component SearchFlow
 *
 * @returns {JSX.Element} - /search 모바일 지역 검색 화면입니다.
 * @example <SearchFlow />
 * @note 서버 배포 전에는 lib/search의 mock 데이터로 최근 검색, 검색 결과, 요즘 뜨는 동네를 확인합니다.
 * @author 목소연
 */
export default function SearchFlow() {
  const router = useRouter();
  const colorStyle = useMemo(() => createSearchPageColorStyle(), []);
  const {
    center: mapCenter,
    centerUpdateKey: mapCenterUpdateKey,
    currentLocation,
    initializeCurrentLocation,
    moveToCurrentLocation,
    updateViewport,
    zoom,
  } = useMapViewport();
  const [keyword, setKeyword] = useState("");
  const [activeSort, setActiveSort] = useState<RegionSearchSort>("distance");
  const [recentKeywords, setRecentKeywords] = useState<RecentRegionKeyword[]>(
    [],
  );
  const [trendingRegions, setTrendingRegions] = useState<TrendingRegionItem[]>(
    [],
  );
  const [regions, setRegions] = useState<RegionSearchItem[]>([]);
  const [mapRegions, setMapRegions] = useState<MapRegionFeature[]>([]);
  const compareItems = useCompareItems((state) => state.items);
  const removeCompareItem = useCompareItems((state) => state.removeItem);
  const [hasSetupRequiredState, setHasSetupRequiredState] = useState(false);
  const trimmedKeyword = keyword.trim();
  const hasKeyword = trimmedKeyword.length > 0;

  useEffect(() => {
    let shouldIgnore = false;
    const storedSession = getStoredSession();

    initializeCurrentLocation();

    const loadInitialSearchData = async () => {
      const [recentResponse, trendingResponse] = await Promise.all([
        getRecentRegionKeywords({
          session_id: storedSession?.sessionId ?? "demo-session",
          size: 10,
        }),
        getTrendingRegions({
          lat: currentLocation?.lat,
          lng: currentLocation?.lng,
          period: "weekly",
          size: 10,
        }),
      ]);

      if (!shouldIgnore) {
        setRecentKeywords(recentResponse.recent_keywords);
        setTrendingRegions(trendingResponse.regions);
      }
    };

    void loadInitialSearchData();

    return () => {
      shouldIgnore = true;
    };
  }, [currentLocation, initializeCurrentLocation]);

  useEffect(() => {
    let shouldIgnore = false;
    const storedSession = getStoredSession();

    const loadMapRegions = async () => {
      const response = await getHomeMapRegions({
        session_id: storedSession?.sessionId,
      });

      if (!shouldIgnore) {
        setMapRegions(response);
      }
    };

    void loadMapRegions();

    return () => {
      shouldIgnore = true;
    };
  }, []);

  useEffect(() => {
    if (!hasKeyword) {
      return;
    }

    let shouldIgnore = false;

    const loadSearchRegions = async () => {
      const storedSession = getStoredSession();
      const storedOnboardingDetail = storedSession
        ? getStoredOnboardingDetail(storedSession.sessionId)
        : null;
      const hasTargetStation = Boolean(storedOnboardingDetail?.target_station);

      if (activeSort === "target_station_distance" && !hasTargetStation) {
        if (!shouldIgnore) {
          setRegions([]);
          setHasSetupRequiredState(true);
        }

        return;
      }

      const response = await searchRegions(
        createRegionSearchRequest({
          activeSort,
          currentLocation,
          keyword: trimmedKeyword,
          sessionId:
            activeSort === "target_station_distance" && !hasTargetStation
              ? undefined
              : storedSession?.sessionId,
        }),
      );

      if (!shouldIgnore) {
        setRegions(response.regions);
        setHasSetupRequiredState(false);
      }
    };

    void loadSearchRegions();

    return () => {
      shouldIgnore = true;
    };
  }, [activeSort, currentLocation, hasKeyword, trimmedKeyword]);

  const handleSearchSubmit = async () => {
    if (!hasKeyword) {
      return;
    }

    const storedSession = getStoredSession();

    await saveRecentRegionKeyword({
      session_id: storedSession?.sessionId ?? "demo-session",
      keyword: trimmedKeyword,
    });

    const recentResponse = await getRecentRegionKeywords({
      session_id: storedSession?.sessionId ?? "demo-session",
      size: 10,
    });

    setRecentKeywords(recentResponse.recent_keywords);
  };

  const handleRegionClick = async (region: RegionSearchItem) => {
    const storedSession = getStoredSession();

    await saveRecentRegionKeyword({
      session_id: storedSession?.sessionId ?? "demo-session",
      keyword: trimmedKeyword || region.region_name,
    });
    await saveRegionSearchClick({
      session_id: storedSession?.sessionId,
      keyword: trimmedKeyword || undefined,
      region_code: region.region_code,
    });
    router.push(`${ROUTES.home}?region=${region.region_code}&focus=region`);
  };

  const handleRecentKeywordClick = (recentKeyword: string) => {
    setKeyword(recentKeyword);
  };

  const handleTrendingRegionClick = (region: TrendingRegionItem) => {
    router.push(createFocusedRegionRoute(region.region_code));
  };

  const handleKeywordChange = (value: string) => {
    setKeyword(value);

    if (!value.trim()) {
      setRegions([]);
      setHasSetupRequiredState(false);
    }
  };

  const handleClear = () => {
    setKeyword("");
    setRegions([]);
    setHasSetupRequiredState(false);
  };

  const handleMapRegionSelect = (region: MapRegionFeature) => {
    router.push(`${ROUTES.home}?region=${region.region_code}`);
  };

  const handleRemoveCompareItem = (id: string) => {
    removeCompareItem(id);
  };

  return (
    <main
      className="min-h-dvh bg-[var(--search-page-bg)] text-[var(--search-page-text)]"
      style={colorStyle}
    >
      <section className="flex h-dvh flex-col overflow-hidden bg-[var(--search-page-bg)] desktop:hidden">
        <form
          className="shrink-0 pt-5"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSearchSubmit();
          }}
        >
          <AppHeader
            onBackClick={() => router.back()}
            onSearchChange={(event) => handleKeywordChange(event.target.value)}
            onSearchClear={handleClear}
            searchInputClassName="text-base!"
            searchPlaceholder="지역 명, 지하철 역"
            searchValue={keyword}
            variant="search"
          />
        </form>

        {hasKeyword ? (
          <SearchResultView
            activeSort={activeSort}
            hasSetupRequiredState={hasSetupRequiredState}
            onRegionClick={(region) => void handleRegionClick(region)}
            onSetupClick={() => router.push(ROUTES.setup)}
            onSortChange={(sort) => setActiveSort(sort)}
            regions={regions}
          />
        ) : (
          <SearchLandingView
            onRecentKeywordClick={handleRecentKeywordClick}
            onTrendingRegionClick={handleTrendingRegionClick}
            recentKeywords={recentKeywords}
            trendingRegions={trendingRegions}
          />
        )}
      </section>

      <DesktopSearchMapView
        activeSort={activeSort}
        compareItems={compareItems}
        currentLocation={currentLocation}
        hasSetupRequiredState={hasSetupRequiredState}
        keyword={keyword}
        mapCenter={mapCenter}
        mapCenterUpdateKey={mapCenterUpdateKey}
        mapRegions={mapRegions}
        onClear={handleClear}
        onCompareClick={() => router.push(ROUTES.compare)}
        onKeywordChange={handleKeywordChange}
        onRecentKeywordClick={handleRecentKeywordClick}
        onRegionClick={(region) => void handleRegionClick(region)}
        onTrendingRegionClick={handleTrendingRegionClick}
        onRemoveCompareItem={handleRemoveCompareItem}
        onSetupClick={() => router.push(ROUTES.setup)}
        onSortChange={(sort) => setActiveSort(sort)}
        onSubmit={() => void handleSearchSubmit()}
        onMapRegionSelect={handleMapRegionSelect}
        onMoveToCurrentLocation={moveToCurrentLocation}
        onViewportChange={updateViewport}
        recentKeywords={recentKeywords}
        regions={regions}
        trendingRegions={trendingRegions}
        zoom={zoom}
      />
    </main>
  );
}

/**
 * @function createRegionSearchRequest
 *
 * @param {object} params - 검색어, 정렬값, 위치와 세션 상태입니다.
 * @returns {RegionSearchRequest} - 백엔드 명세에 맞춘 지역 검색 요청입니다.
 * @example createRegionSearchRequest({ keyword: "수유", activeSort: "distance", currentLocation, sessionId })
 * @note 현위치순은 lat/lng가 있을 때만 distance를 보내고, 좌표가 없으면 relevance로 검색합니다.
 * @author 목소연
 */
function createRegionSearchRequest({
  activeSort,
  currentLocation,
  keyword,
  sessionId,
}: {
  activeSort: RegionSearchSort;
  currentLocation: MapCenter | null;
  keyword: string;
  sessionId?: string;
}): RegionSearchRequest {
  if (activeSort === "distance") {
    return {
      keyword,
      lat: currentLocation?.lat,
      lng: currentLocation?.lng,
      page: 1,
      session_id: sessionId,
      size: 20,
      sort: currentLocation ? "distance" : "relevance",
    };
  }

  return {
    keyword,
    page: 1,
    session_id: sessionId,
    size: 20,
    sort: activeSort,
  };
}

interface DesktopSearchMapViewProps {
  activeSort: RegionSearchSort;
  compareItems: CompareBarItem[];
  currentLocation: MapCenter | null;
  hasSetupRequiredState: boolean;
  keyword: string;
  mapCenter: MapCenter;
  mapCenterUpdateKey: number;
  mapRegions: MapRegionFeature[];
  recentKeywords: RecentRegionKeyword[];
  regions: RegionSearchItem[];
  trendingRegions: TrendingRegionItem[];
  onClear: () => void;
  onCompareClick: () => void;
  onKeywordChange: (value: string) => void;
  onMapRegionSelect: (region: MapRegionFeature) => void;
  onMoveToCurrentLocation: () => void;
  onViewportChange: (viewport: { center: MapCenter; zoom: number }) => void;
  onRecentKeywordClick: (keyword: string) => void;
  onRegionClick: (region: RegionSearchItem) => void;
  onTrendingRegionClick: (region: TrendingRegionItem) => void;
  onRemoveCompareItem: (id: string) => void;
  onSetupClick: () => void;
  onSortChange: (sort: RegionSearchSort) => void;
  onSubmit: () => void;
  zoom: number;
}

/**
 * @component DesktopSearchMapView
 *
 * @param {DesktopSearchMapViewProps} props - 데스크탑 검색/지도 상태와 액션입니다.
 * @returns {JSX.Element} - 홈 지도 기반 데스크탑 검색 사이드 패널 화면입니다.
 * @example <DesktopSearchMapView keyword={keyword} mapRegions={regions} />
 * @note 데스크탑 검색은 좌측 MenuBar와 열린 SidePanel을 지도 위에 고정합니다.
 * @author 목소연
 */
function DesktopSearchMapView({
  activeSort,
  compareItems,
  currentLocation,
  hasSetupRequiredState,
  keyword,
  mapCenter,
  mapCenterUpdateKey,
  mapRegions,
  onClear,
  onCompareClick,
  onKeywordChange,
  onMapRegionSelect,
  onMoveToCurrentLocation,
  onViewportChange,
  onRecentKeywordClick,
  onRegionClick,
  onTrendingRegionClick,
  onRemoveCompareItem,
  onSetupClick,
  onSortChange,
  onSubmit,
  recentKeywords,
  regions,
  trendingRegions,
  zoom,
}: DesktopSearchMapViewProps) {
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);

  return (
    <section className="hidden h-dvh w-full bg-[var(--search-page-bg)] desktop:flex">
      <MenuBar />
      <div
        data-toast-map-area
        className="relative min-w-0 flex-1 overflow-hidden"
      >
        <NaverMapCanvas
          center={mapCenter}
          centerUpdateKey={mapCenterUpdateKey}
          centerInsetLeft={isSidePanelOpen ? DESKTOP_SIDE_PANEL_WIDTH : 0}
          currentLocation={currentLocation}
          onRegionSelect={onMapRegionSelect}
          onViewportChange={onViewportChange}
          regions={mapRegions}
          zoom={zoom}
        />
        <DesktopMapControls
          compareItems={compareItems}
          isSidePanelOpen={isSidePanelOpen}
          onCompareClick={onCompareClick}
          onRemoveCompareItem={onRemoveCompareItem}
          onCurrentLocationClick={onMoveToCurrentLocation}
        />

        <SidePanel
          className="absolute inset-y-0 left-0 z-40"
          open={isSidePanelOpen}
          onOpenChange={setIsSidePanelOpen}
        >
          <DesktopSearchPanelContent
            activeSort={activeSort}
            hasSetupRequiredState={hasSetupRequiredState}
            keyword={keyword}
            onClear={onClear}
            onKeywordChange={onKeywordChange}
            onRecentKeywordClick={onRecentKeywordClick}
            onRegionClick={onRegionClick}
            onTrendingRegionClick={onTrendingRegionClick}
            onSetupClick={onSetupClick}
            onSortChange={onSortChange}
            onSubmit={onSubmit}
            recentKeywords={recentKeywords}
            regions={regions}
            trendingRegions={trendingRegions}
          />
        </SidePanel>
      </div>
    </section>
  );
}

interface DesktopSearchPanelContentProps {
  activeSort: RegionSearchSort;
  hasSetupRequiredState: boolean;
  keyword: string;
  recentKeywords: RecentRegionKeyword[];
  regions: RegionSearchItem[];
  trendingRegions: TrendingRegionItem[];
  onClear: () => void;
  onKeywordChange: (value: string) => void;
  onRecentKeywordClick: (keyword: string) => void;
  onRegionClick: (region: RegionSearchItem) => void;
  onTrendingRegionClick: (region: TrendingRegionItem) => void;
  onSetupClick: () => void;
  onSortChange: (sort: RegionSearchSort) => void;
  onSubmit: () => void;
}

/**
 * @component DesktopSearchPanelContent
 *
 * @param {DesktopSearchPanelContentProps} props - 데스크탑 검색 패널 상태와 액션입니다.
 * @returns {JSX.Element} - Figma 데스크탑 검색 사이드패널 본문입니다.
 * @example <DesktopSearchPanelContent keyword={keyword} regions={regions} />
 * @note 상단 검색 영역은 88px, 본문은 16px 좌우 여백과 8px 상단 여백을 유지합니다.
 * @author 목소연
 */
function DesktopSearchPanelContent({
  activeSort,
  hasSetupRequiredState,
  keyword,
  onClear,
  onKeywordChange,
  onRecentKeywordClick,
  onRegionClick,
  onTrendingRegionClick,
  onSetupClick,
  onSortChange,
  onSubmit,
  recentKeywords,
  regions,
  trendingRegions,
}: DesktopSearchPanelContentProps) {
  return (
    <>
      <form
        className="flex w-full shrink-0 items-start bg-white px-4 py-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <Search
          className="max-w-none"
          onChange={(event) => onKeywordChange(event.target.value)}
          onClear={onClear}
          placeholder="지역 명, 지하철 역"
          state="focus"
          value={keyword}
        />
      </form>

      <div className="flex min-h-0 flex-1 flex-col px-4 pt-2 pb-5">
        {keyword.trim() ? (
          <SearchResultView
            activeSort={activeSort}
            hasSetupRequiredState={hasSetupRequiredState}
            layout="desktop"
            onRegionClick={onRegionClick}
            onSetupClick={onSetupClick}
            onSortChange={onSortChange}
            regions={regions}
          />
        ) : (
          <SearchLandingView
            layout="desktop"
            onRecentKeywordClick={onRecentKeywordClick}
            onTrendingRegionClick={onTrendingRegionClick}
            recentKeywords={recentKeywords}
            trendingRegions={trendingRegions}
          />
        )}
      </div>
    </>
  );
}

interface SearchLandingViewProps {
  layout?: "mobile" | "desktop";
  recentKeywords: RecentRegionKeyword[];
  trendingRegions: TrendingRegionItem[];
  onRecentKeywordClick: (keyword: string) => void;
  onTrendingRegionClick: (region: TrendingRegionItem) => void;
}

/**
 * @component SearchLandingView
 *
 * @param {SearchLandingViewProps} props - 최근 검색어, 트렌딩 지역과 검색 focus 핸들러입니다.
 * @returns {JSX.Element} - 검색어 입력 전 기본 검색 화면입니다.
 * @example <SearchLandingView recentKeywords={recentKeywords} trendingRegions={regions} />
 * @note Figma의 최근 검색어와 요즘 뜨는 동네 영역을 구성합니다.
 * @author 목소연
 */
function SearchLandingView({
  layout = "mobile",
  onRecentKeywordClick,
  onTrendingRegionClick,
  recentKeywords,
  trendingRegions,
}: SearchLandingViewProps) {
  if (layout === "desktop") {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-hidden">
        <RecentSearchSection
          layout="desktop"
          onKeywordClick={onRecentKeywordClick}
          recentKeywords={recentKeywords}
        />
        <TrendingRegionSection
          layout="desktop"
          onRegionClick={onTrendingRegionClick}
          regions={trendingRegions}
        />
      </div>
    );
  }

  return (
    <ScrollArea variant="reserved" showScrollbar={false} className="flex-1 px-4 pt-2 pb-8">
      <RecentSearchSection
        onKeywordClick={onRecentKeywordClick}
        recentKeywords={recentKeywords}
      />
      <TrendingRegionSection
        onRegionClick={onTrendingRegionClick}
        regions={trendingRegions}
      />
    </ScrollArea>
  );
}

interface RecentSearchSectionProps {
  layout?: "mobile" | "desktop";
  recentKeywords: RecentRegionKeyword[];
  onKeywordClick: (keyword: string) => void;
}

/**
 * @component RecentSearchSection
 *
 * @param {RecentSearchSectionProps} props - 최근 검색어 목록과 클릭 핸들러입니다.
 * @returns {JSX.Element} - 최근 검색어 chip 목록 또는 empty 상태입니다.
 * @example <RecentSearchSection recentKeywords={recentKeywords} onKeywordClick={setKeyword} />
 * @note 현재 디자인 기준에서 개별 삭제 액션은 제외하고 조회/선택만 제공합니다.
 * @author 목소연
 */
function RecentSearchSection({
  layout = "mobile",
  onKeywordClick,
  recentKeywords,
}: RecentSearchSectionProps) {
  const displayedRecentKeywords =
    layout === "desktop" ? recentKeywords.slice(0, 10) : recentKeywords;

  return (
    <section className={layout === "desktop" ? "" : "mb-8"}>
      <h1
        className={joinClassNames(
          displayedRecentKeywords.length > 0 ? "mb-2" : "mb-4",
          layout === "desktop" ? "px-2.5 typo-head3-m-18" : "typo-head3-r-18",
        )}
      >
        최근 검색
      </h1>
      {displayedRecentKeywords.length > 0 ? (
        <ScrollArea
          variant="reserved"
          orientation={layout === "desktop" ? "vertical" : "horizontal"}
          className={layout === "desktop" ? "px-2.5" : "-mx-4 px-4 pb-1"}
          viewportClassName={layout === "desktop" ? "max-h-[88px]" : ""}
          contentClassName={
            layout === "desktop"
              ? "flex flex-wrap gap-x-2"
              : "flex w-max min-w-full flex-nowrap gap-2"
          }
        >
          {displayedRecentKeywords.map(
            ({ keyword, searched_at: searchedAt }) => (
              <div
                className="flex h-11 shrink-0 items-center"
                key={`${keyword}-${searchedAt}`}
              >
                <button
                  className="h-9 shrink-0 rounded-[18px] border-[1.5px] border-[var(--search-page-chip-border)] bg-[var(--search-page-chip-bg)] px-3 text-[var(--search-page-text)] transition-colors hover:bg-gray-50 active:bg-gray-100 typo-body1-r-15"
                  onClick={() => onKeywordClick(keyword)}
                  type="button"
                >
                  {keyword}
                </button>
              </div>
            ),
          )}
        </ScrollArea>
      ) : (
        <p className={joinClassNames(
          "text-[var(--search-page-muted)] typo-body1-r-15",
          layout === "desktop" && "px-2.5",
        )}>
          최근 검색어가 없습니다.
        </p>
      )}
    </section>
  );
}

interface TrendingRegionSectionProps {
  layout?: "mobile" | "desktop";
  onRegionClick: (region: TrendingRegionItem) => void;
  regions: TrendingRegionItem[];
}

/**
 * @component TrendingRegionSection
 *
 * @param {TrendingRegionSectionProps} props - 요즘 뜨는 동네 목록입니다.
 * @returns {JSX.Element} - 2열 순위형 트렌딩 지역 목록입니다.
 * @example <TrendingRegionSection regions={trendingRegions} />
 * @note rank 1~3은 primary, 이후 순위는 secondary 토큰으로 강조합니다.
 * @author 목소연
 */
function TrendingRegionSection({
  layout = "mobile",
  onRegionClick,
  regions,
}: TrendingRegionSectionProps) {
  return (
    <section>
      <h1
        className={joinClassNames(
          "mb-2",
          layout === "desktop" ? "px-2.5 typo-head3-m-18" : "typo-head3-r-18",
        )}
      >
        요즘 뜨는 동네
      </h1>
      <div
        className={joinClassNames(
          layout === "desktop"
            ? "grid gap-y-0"
            : "grid grid-flow-col grid-cols-2 grid-rows-5 gap-0",
        )}
      >
        {regions.map((region) => layout === "desktop" ? (
          <button
            className="flex h-11 w-full min-w-0 items-center justify-between gap-3 rounded px-2.5 text-left text-[var(--search-page-text)] transition-colors duration-150 hover:bg-gray-50 active:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--search-page-rank-primary)] typo-body1-r-15"
            key={region.region_code}
            onClick={() => onRegionClick(region)}
            type="button"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={joinClassNames(
                  "w-3 shrink-0 text-right typo-body1-m-15",
                  region.rank <= 3
                    ? "text-[var(--search-page-rank-primary)]"
                    : "text-[var(--search-page-rank-secondary)]",
                )}
              >
                {region.rank}
              </span>
              <span className="min-w-0 truncate">
                {region.sigungu_name} {region.region_name}
              </span>
            </span>
            <span className="shrink-0 text-[var(--search-page-muted)]">
              {region.distance_km?.toFixed(1) ?? "-"} km
            </span>
          </button>
        ) : (
          <div
            className={joinClassNames(
              "min-w-0 typo-body1-r-15",
              "flex h-11 items-center gap-2",
            )}
            key={region.region_code}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={joinClassNames(
                  "shrink-0 typo-body1-sb-15",
                  region.rank <= 3
                    ? "text-[var(--search-page-rank-primary)]"
                    : "text-[var(--search-page-rank-secondary)]",
                )}
              >
                {region.rank}
              </span>
              <button
                className="min-w-0 truncate text-left focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--search-page-rank-primary)]"
                onClick={() => onRegionClick(region)}
                type="button"
              >
                {region.sigungu_name} {region.region_name}
              </button>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

interface SearchResultViewProps {
  activeSort: RegionSearchSort;
  hasSetupRequiredState: boolean;
  layout?: "mobile" | "desktop";
  regions: RegionSearchItem[];
  onRegionClick: (region: RegionSearchItem) => void;
  onSetupClick: () => void;
  onSortChange: (sort: RegionSearchSort) => void;
}

/**
 * @component SearchResultView
 *
 * @param {SearchResultViewProps} props - 검색 결과, 정렬 상태와 클릭 핸들러입니다.
 * @returns {JSX.Element} - 지역 검색 결과 목록 또는 설정 필요 empty 상태입니다.
 * @example <SearchResultView activeSort="distance" regions={regions} />
 * @note 기준 역순은 세션 기반 셋업 정보가 없으면 설정 이동 empty 상태를 보여줍니다.
 * @author 목소연
 */
function SearchResultView({
  activeSort,
  hasSetupRequiredState,
  layout = "mobile",
  onRegionClick,
  onSetupClick,
  onSortChange,
  regions,
}: SearchResultViewProps) {
  const resultsScrollRef = useRef<HTMLDivElement>(null);

  const handleSortChange = (value: string) => {
    onSortChange(value as RegionSearchSort);
    resultsScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TabBar
        activeValue={activeSort}
        className={joinClassNames("shrink-0", layout === "mobile" && "px-4")}
        itemClassName="min-w-0 flex-1"
        items={SEARCH_SORT_TABS}
        onValueChange={handleSortChange}
        theme="light"
      />
      {hasSetupRequiredState ? (
        <SetupRequiredEmptyState layout={layout} onSetupClick={onSetupClick} />
      ) : (
        <RegionSearchResults
          scrollContainerRef={resultsScrollRef}
          activeSort={activeSort}
          layout={layout}
          onRegionClick={onRegionClick}
          regions={regions}
        />
      )}
    </div>
  );
}

interface RegionSearchResultsProps {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  activeSort: RegionSearchSort;
  layout?: "mobile" | "desktop";
  regions: RegionSearchItem[];
  onRegionClick: (region: RegionSearchItem) => void;
}

/**
 * @component RegionSearchResults
 *
 * @param {RegionSearchResultsProps} props - 검색 결과 목록과 클릭 핸들러입니다.
 * @returns {JSX.Element} - 지역 검색 결과 리스트입니다.
 * @example <RegionSearchResults regions={regions} onRegionClick={handleClick} />
 * @note 지역명 앞에는 시군구명을 붙여 Figma 검색 결과 표기와 맞춥니다.
 * @author 목소연
 */
function RegionSearchResults({
  activeSort,
  layout = "mobile",
  onRegionClick,
  regions,
  scrollContainerRef,
}: RegionSearchResultsProps) {
  const shouldShowDistance = layout === "desktop" && activeSort === "distance";

  return (
    <ScrollArea
      variant="reserved"
      ref={scrollContainerRef}
      className={joinClassNames(
        "flex-1",
        layout === "desktop" ? "pt-2" : "px-4 pt-3 pb-8",
      )}
    >
      {regions.map((region) => (
        <button
          className={joinClassNames(
            "flex h-11 w-full items-center justify-between gap-3 text-left text-[var(--search-page-text)] transition-colors duration-150 hover:bg-gray-50 active:bg-gray-100 typo-body1-r-15",
            layout === "desktop" && "rounded px-2.5",
          )}
          key={region.region_code}
          onClick={() => onRegionClick(region)}
          type="button"
        >
          <span className="truncate">{formatRegionSearchResult(region)}</span>
          {shouldShowDistance ? (
            <span className="shrink-0 text-[var(--search-page-muted)]">
              {region.distance_km?.toFixed(1) ?? "-"} km
            </span>
          ) : null}
        </button>
      ))}
    </ScrollArea>
  );
}

interface SetupRequiredEmptyStateProps {
  layout?: "mobile" | "desktop";
  onSetupClick: () => void;
}

/**
 * @component SetupRequiredEmptyState
 *
 * @param {SetupRequiredEmptyStateProps} props - 설정 페이지 이동 핸들러입니다.
 * @returns {JSX.Element} - 기준 역순 검색을 위한 설정 필요 empty 상태입니다.
 * @example <SetupRequiredEmptyState onSetupClick={goToSetup} />
 * @note API 연동 전 demo에서는 세션이 없을 때 기준 역순 탭에서 노출됩니다.
 * @author 목소연
 */
function SetupRequiredEmptyState({
  layout = "mobile",
  onSetupClick,
}: SetupRequiredEmptyStateProps) {
  return (
    <div
      className={joinClassNames(
        "flex min-h-0 flex-1 flex-col items-center justify-center gap-5 text-center",
        layout === "desktop" ? "pb-[100px] pt-10" : "px-4 pb-20",
      )}
    >
      <p className="whitespace-pre-line text-[var(--search-page-muted)] typo-body1-m-15">
        입력한 정보가 없어요.{"\n"}노른자 동네 설정을 완료해주세요.
      </p>
      <Button
        className="border-[1.5px]"
        leftIcon={null}
        onClick={onSetupClick}
        rightIcon={null}
        size="l"
        variant="outline"
      >
        설정하러 가기
      </Button>
    </div>
  );
}

/**
 * @function formatRegionSearchResult
 *
 * @param {RegionSearchItem} region - 표시할 지역 검색 결과입니다.
 * @returns {string} - 검색 결과 행에 표시할 문자열입니다.
 * @example formatRegionSearchResult(region)
 * @note 검색어 종류와 관계없이 "시군구명 지역명" 형식으로 표시합니다.
 * @author 목소연
 */
function formatRegionSearchResult(region: RegionSearchItem): string {
  return `${region.sigungu_name} ${region.region_name}`;
}
