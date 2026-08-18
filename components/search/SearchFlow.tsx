"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import TabBar, { type TabBarItem } from "@/components/common/TabBar";
import {
  getRecentRegionKeywords,
  getTrendingRegions,
  saveRecentRegionKeyword,
  saveRegionSearchClick,
  searchRegions,
} from "@/src/lib/search";
import { COLORS } from "@/src/lib/colors";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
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
  const [activeSort, setActiveSort] =
    useState<RegionSearchSort>("distance");
  const [recentKeywords, setRecentKeywords] = useState<RecentRegionKeyword[]>(
    [],
  );
  const [trendingRegions, setTrendingRegions] = useState<TrendingRegionItem[]>(
    [],
  );
  const [regions, setRegions] = useState<RegionSearchItem[]>([]);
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

      <section className="hidden min-h-dvh items-center justify-center bg-[var(--search-page-bg)] desktop:flex">
        <p className="text-[var(--search-page-muted)] typo-body1-r-15">
          데스크탑 검색 UI는 추후 구현 예정입니다.
        </p>
      </section>
    </main>
  );
}

interface SearchLandingViewProps {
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
  onRecentKeywordClick,
  recentKeywords,
  trendingRegions,
}: SearchLandingViewProps) {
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
  onKeywordClick,
  recentKeywords,
}: RecentSearchSectionProps) {
  return (
    <section className="mb-8">
      <h1 className="mb-3 typo-head3-r-18">최근 검색</h1>
      {recentKeywords.length > 0 ? (
        <div className="-mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {recentKeywords.map(({ keyword, searched_at: searchedAt }) => (
            <button
              className="h-8 shrink-0 rounded-[16px] border border-[var(--search-page-chip-border)] bg-[var(--search-page-chip-bg)] px-3 text-[var(--search-page-text)] transition-colors hover:bg-gray-50 active:bg-gray-100 typo-body1-r-15"
              key={`${keyword}-${searchedAt}`}
              onClick={() => onKeywordClick(keyword)}
              type="button"
            >
              {keyword}
            </button>
          ))}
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
function TrendingRegionSection({ regions }: TrendingRegionSectionProps) {
  return (
    <section>
      <h1 className="mb-3 typo-head3-r-18">요즘 뜨는 동네</h1>
      <div className="grid grid-cols-2 gap-x-5 gap-y-3">
        {regions.map((region) => (
          <div
            className="flex min-w-0 items-center gap-2 typo-body1-r-15"
            key={region.region_code}
          >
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
          </div>
        ))}
      </div>
    </section>
  );
}

interface SearchResultViewProps {
  activeSort: RegionSearchSort;
  hasSetupRequiredState: boolean;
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
  onRegionClick,
  onSetupClick,
  onSortChange,
  regions,
}: SearchResultViewProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TabBar
        activeValue={activeSort}
        className="shrink-0 px-4"
        itemClassName="min-w-0 flex-1"
        items={SEARCH_SORT_TABS}
        onValueChange={(value) => onSortChange(value as RegionSearchSort)}
        theme="light"
      />
      {hasSetupRequiredState ? (
        <SetupRequiredEmptyState onSetupClick={onSetupClick} />
      ) : (
        <RegionSearchResults
          onRegionClick={onRegionClick}
          regions={regions}
        />
      )}
    </div>
  );
}

interface RegionSearchResultsProps {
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
  onRegionClick,
  regions,
}: RegionSearchResultsProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-8">
      {regions.map((region) => (
        <button
          className="flex h-10 w-full items-center text-left text-[var(--search-page-text)] transition-colors hover:bg-gray-50 active:bg-gray-100 typo-body1-r-15"
          key={region.region_code}
          onClick={() => onRegionClick(region)}
          type="button"
        >
          <span className="truncate">
            {formatRegionSearchResult(region)}
          </span>
        </button>
      ))}
    </div>
  );
}

interface SetupRequiredEmptyStateProps {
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
function SetupRequiredEmptyState({ onSetupClick }: SetupRequiredEmptyStateProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-4 pb-20 text-center">
      <p className="whitespace-pre-line text-[var(--search-page-muted)] typo-body1-r-15">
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
