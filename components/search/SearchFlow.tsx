"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import MenuBar from "@/components/common/MenuBar";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import TabBar, { type TabBarItem } from "@/components/common/TabBar";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import {
  getRecentRegionKeywords,
  getTrendingRegions,
  saveRecentRegionKeyword,
  saveRegionSearchClick,
  searchRegions,
} from "@/src/lib/search";
import { COLORS } from "@/src/lib/colors";
import { getHomeMapRegions } from "@/src/lib/regions";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { MapRegionFeature } from "@/src/types/region";
import type {
  RecentRegionKeyword,
  RegionSearchItem,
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

interface MapCenter {
  lat: number;
  lng: number;
}

const SEARCH_SORT_TABS: TabBarItem[] = [
  {
    label: "현위치순",
    value: "distance",
  },
  {
    label: "거주비순",
    value: "rent",
  },
  {
    label: "기준 역순",
    value: "target_station_distance",
  },
];

const DEFAULT_MAP_CENTER: MapCenter = {
  lat: 37.5459,
  lng: 127.1368,
};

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
  const [keyword, setKeyword] = useState("");
  const [activeSort, setActiveSort] = useState<RegionSearchSort>("distance");
  const [recentKeywords, setRecentKeywords] = useState<RecentRegionKeyword[]>(
    [],
  );
  const [trendingRegions, setTrendingRegions] = useState<TrendingRegionItem[]>(
    [],
  );
  const [mapCenter, setMapCenter] = useState<MapCenter>(DEFAULT_MAP_CENTER);
  const [currentLocation, setCurrentLocation] = useState<MapCenter | null>(
    null,
  );
  const [regions, setRegions] = useState<RegionSearchItem[]>([]);
  const [mapRegions, setMapRegions] = useState<MapRegionFeature[]>([]);
  const [selectedMapRegion, setSelectedMapRegion] =
    useState<MapRegionFeature | null>(null);
  const [compareItems, setCompareItems] = useState<CompareBarItem[]>([]);
  const [hasSetupRequiredState, setHasSetupRequiredState] = useState(false);
  const trimmedKeyword = keyword.trim();
  const hasKeyword = trimmedKeyword.length > 0;

  useEffect(() => {
    let shouldIgnore = false;
    const storedSession = getStoredSession();

    const loadInitialSearchData = async () => {
      const [recentResponse, trendingResponse] = await Promise.all([
        getRecentRegionKeywords({
          session_id: storedSession?.sessionId ?? "demo-session",
          size: 10,
        }),
        getTrendingRegions({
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
  }, []);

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
      const response = await searchRegions({
        keyword: trimmedKeyword,
        page: 1,
        size: 20,
        session_id: storedSession?.sessionId,
        sort: activeSort,
      });

      if (!shouldIgnore) {
        setRegions(response.regions);
        setHasSetupRequiredState(
          activeSort === "target_station_distance" && !storedSession,
        );
      }
    };

    void loadSearchRegions();

    return () => {
      shouldIgnore = true;
    };
  }, [activeSort, hasKeyword, trimmedKeyword]);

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
    router.push(`/regions/${region.region_code}`);
  };

  const handleRecentKeywordClick = (recentKeyword: string) => {
    setKeyword(recentKeyword);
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
    setSelectedMapRegion(region);
  };

  const handleMoveToCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMapCenter(DEFAULT_MAP_CENTER);
      setCurrentLocation(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCenter = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setMapCenter(nextCenter);
        setCurrentLocation(nextCenter);
      },
      () => {
        setMapCenter(DEFAULT_MAP_CENTER);
        setCurrentLocation(null);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000,
      },
    );
  };

  const handleRemoveCompareItem = (id: string) => {
    setCompareItems((currentItems) =>
      currentItems.filter((item) => item.id !== id),
    );
  };

  return (
    <main
      className="min-h-dvh bg-[var(--search-page-bg)] text-[var(--search-page-text)]"
      style={colorStyle}
    >
      <section className="flex h-dvh flex-col overflow-hidden bg-[var(--search-page-bg)] desktop:hidden">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleSearchSubmit();
          }}
        >
          <AppHeader
            onBackClick={() => router.back()}
            onSearchChange={(event) => handleKeywordChange(event.target.value)}
            onSearchClear={handleClear}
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
        mapRegions={mapRegions}
        onClear={handleClear}
        onCompareClick={() => router.push(ROUTES.compare)}
        onKeywordChange={handleKeywordChange}
        onRecentKeywordClick={handleRecentKeywordClick}
        onRegionClick={(region) => void handleRegionClick(region)}
        onRemoveCompareItem={handleRemoveCompareItem}
        onSetupClick={() => router.push(ROUTES.setup)}
        onSortChange={(sort) => setActiveSort(sort)}
        onSubmit={() => void handleSearchSubmit()}
        onMapRegionSelect={handleMapRegionSelect}
        onMoveToCurrentLocation={handleMoveToCurrentLocation}
        recentKeywords={recentKeywords}
        regions={regions}
        selectedMapRegion={selectedMapRegion}
        trendingRegions={trendingRegions}
      />
    </main>
  );
}

interface DesktopSearchMapViewProps {
  activeSort: RegionSearchSort;
  compareItems: CompareBarItem[];
  currentLocation: MapCenter | null;
  hasSetupRequiredState: boolean;
  keyword: string;
  mapCenter: MapCenter;
  mapRegions: MapRegionFeature[];
  recentKeywords: RecentRegionKeyword[];
  regions: RegionSearchItem[];
  selectedMapRegion: MapRegionFeature | null;
  trendingRegions: TrendingRegionItem[];
  onClear: () => void;
  onCompareClick: () => void;
  onKeywordChange: (value: string) => void;
  onMapRegionSelect: (region: MapRegionFeature) => void;
  onMoveToCurrentLocation: () => void;
  onRecentKeywordClick: (keyword: string) => void;
  onRegionClick: (region: RegionSearchItem) => void;
  onRemoveCompareItem: (id: string) => void;
  onSetupClick: () => void;
  onSortChange: (sort: RegionSearchSort) => void;
  onSubmit: () => void;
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
  mapRegions,
  onClear,
  onCompareClick,
  onKeywordChange,
  onMapRegionSelect,
  onMoveToCurrentLocation,
  onRecentKeywordClick,
  onRegionClick,
  onRemoveCompareItem,
  onSetupClick,
  onSortChange,
  onSubmit,
  recentKeywords,
  regions,
  selectedMapRegion,
  trendingRegions,
}: DesktopSearchMapViewProps) {
  return (
    <section className="hidden h-dvh w-full bg-[var(--search-page-bg)] desktop:flex">
      <MenuBar />
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <NaverMapCanvas
          center={mapCenter}
          currentLocation={currentLocation}
          onRegionSelect={onMapRegionSelect}
          regions={mapRegions}
          selectedRegionCode={selectedMapRegion?.region_code}
        />
        <FloatingActionButton
          className="absolute right-5 bottom-11 z-30"
          onClick={onMoveToCurrentLocation}
          variant="location"
        />
        <div className="absolute bottom-10 left-1/2 z-30 w-[328px] -translate-x-1/2">
          <CompareBar
            className="max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_4px_rgb(0_0_0/10%)]"
            items={compareItems}
            onCompareClick={onCompareClick}
            onRemoveItem={onRemoveCompareItem}
          />
        </div>

        <SidePanel className="absolute inset-y-0 left-0 z-40" open>
          <DesktopSearchPanelContent
            activeSort={activeSort}
            hasSetupRequiredState={hasSetupRequiredState}
            keyword={keyword}
            onClear={onClear}
            onKeywordChange={onKeywordChange}
            onRecentKeywordClick={onRecentKeywordClick}
            onRegionClick={onRegionClick}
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
 * @note 상단 검색 영역은 80px, 본문은 16px 좌우 여백과 8px 상단 여백을 유지합니다.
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
        className="flex h-20 w-full shrink-0 items-start bg-white px-4 py-5"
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
        <TrendingRegionSection layout="desktop" regions={trendingRegions} />
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-8">
      <RecentSearchSection
        onKeywordClick={onRecentKeywordClick}
        recentKeywords={recentKeywords}
      />
      <TrendingRegionSection regions={trendingRegions} />
    </div>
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
      <h1 className="mb-2 typo-head3-m-18">최근 검색</h1>
      {displayedRecentKeywords.length > 0 ? (
        <div
          className={joinClassNames(
            layout === "desktop"
              ? "flex max-h-[88px] flex-wrap gap-x-2 overflow-hidden"
              : "scrollbar-hidden -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1",
          )}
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
        </div>
      ) : (
        <p className="text-[var(--search-page-muted)] typo-body1-r-15">
          최근 검색어가 없습니다.
        </p>
      )}
    </section>
  );
}

interface TrendingRegionSectionProps {
  layout?: "mobile" | "desktop";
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
  regions,
}: TrendingRegionSectionProps) {
  return (
    <section>
      <h1 className="mb-2 typo-head3-m-18">요즘 뜨는 동네</h1>
      <div
        className={joinClassNames(
          layout === "desktop"
            ? "grid gap-y-0"
            : "grid grid-cols-2 gap-x-5 gap-y-3",
        )}
      >
        {regions.map((region) => (
          <div
            className={joinClassNames(
              "min-w-0 typo-body1-r-15",
              layout === "desktop"
                ? "flex h-11 items-center justify-between gap-3"
                : "flex items-center gap-2",
            )}
            key={region.region_code}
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
            {layout === "desktop" && (
              <span className="shrink-0 text-[var(--search-page-muted)]">
                {region.distance_km?.toFixed(1) ?? "-"} km
              </span>
            )}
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
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TabBar
        activeValue={activeSort}
        className={joinClassNames("shrink-0", layout === "mobile" && "px-4")}
        itemClassName="min-w-0 flex-1"
        items={SEARCH_SORT_TABS}
        onValueChange={(value) => onSortChange(value as RegionSearchSort)}
        theme="light"
      />
      {hasSetupRequiredState ? (
        <SetupRequiredEmptyState layout={layout} onSetupClick={onSetupClick} />
      ) : (
        <RegionSearchResults
          layout={layout}
          onRegionClick={onRegionClick}
          regions={regions}
        />
      )}
    </div>
  );
}

interface RegionSearchResultsProps {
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
  layout = "mobile",
  onRegionClick,
  regions,
}: RegionSearchResultsProps) {
  return (
    <div
      className={joinClassNames(
        "min-h-0 flex-1 overflow-y-auto",
        layout === "desktop" ? "pt-2" : "px-4 pt-3 pb-8",
      )}
    >
      {regions.map((region) => (
        <button
          className="flex h-11 w-full items-center justify-between gap-3 text-left text-[var(--search-page-text)] transition-colors hover:bg-gray-50 active:bg-gray-100 typo-body1-r-15"
          key={region.region_code}
          onClick={() => onRegionClick(region)}
          type="button"
        >
          <span className="truncate">{formatRegionSearchResult(region)}</span>
          {layout === "desktop" && (
            <span className="shrink-0 text-[var(--search-page-muted)]">
              {region.distance_km?.toFixed(1) ?? "-"} km
            </span>
          )}
        </button>
      ))}
    </div>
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
        className="w-[120px]"
        leftIcon={null}
        onClick={onSetupClick}
        rightIcon={null}
        size="s"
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
 * @note 역명 매칭 결과가 있으면 Figma처럼 "역명 지역명" 순서로 우선 표시합니다.
 * @author 목소연
 */
function formatRegionSearchResult(region: RegionSearchItem): string {
  const stationName = region.matched_stations[0]?.station_name;

  if (stationName) {
    return `${stationName} ${region.region_name}`;
  }

  return `${region.sigungu_name} ${region.region_name}`;
}
