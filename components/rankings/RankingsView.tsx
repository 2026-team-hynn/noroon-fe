"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useRouter } from "next/navigation";

import BackButton from "@/components/common/BackButton";
import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import ListScrollArea from "@/components/common/ListScrollArea";
import MenuBar from "@/components/common/MenuBar";
import PageError from "@/components/common/PageError";
import RegionCard from "@/components/common/RegionCard";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import {
  useMapViewport,
  type MapCenter,
} from "@/providers/MapViewportProvider";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import { getRankings } from "@/src/lib/ranking";
import { getHomeMapRegions } from "@/src/lib/regions";
import { createRegionDetailRoute, ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { RankingRegionItem, RankingsRequest } from "@/src/types/ranking";
import type { MapRegionFeature } from "@/src/types/region";

export type RankingPageState = "default" | "error";

interface RankingsViewProps {
  state: RankingPageState;
}

/**
 * @component RankingsView
 *
 * @param {RankingsViewProps} props - 랭킹 기본/오류 화면 상태입니다.
 * @returns {JSX.Element} - 모바일과 데스크탑에 적응하는 서울 노른자 랭킹 페이지입니다.
 * @author 목소연
 */
export default function RankingsView({ state }: RankingsViewProps) {
  const router = useRouter();
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const {
    center: mapCenter,
    centerUpdateKey: mapCenterUpdateKey,
    currentLocation,
    initializeCurrentLocation,
    moveToCurrentLocation,
    updateViewport,
    zoom,
  } = useMapViewport();
  const [query, setQuery] = useState(state === "error" ? "명일역" : "");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [mapRegions, setMapRegions] = useState<MapRegionFeature[]>([]);
  const [rankingRegions, setRankingRegions] = useState<RankingRegionItem[]>([]);
  const [rankingStatus, setRankingStatus] = useState<
    "loading" | "success" | "error"
  >(state === "error" ? "error" : "loading");
  const compareItems = useCompareItems((state) => state.items);
  const removeStoredCompareItem = useCompareItems((state) => state.removeItem);
  const isError = rankingStatus === "error";
  const [hasRequestError, setHasRequestError] = useState(state === "error");

  const loadRankingRegions = useCallback(async (keyword?: string) => {
    const storedSession = getStoredSession();
    const trimmedKeyword = keyword?.trim();

    setRankingStatus("loading");
    setHasRequestError(false);

    try {
      const response = await getRankings({
        category: "overall",
        keyword: trimmedKeyword || undefined,
        page: 1,
        session_id: storedSession?.sessionId,
        size: 20,
        sort: "overall",
        subway_line: createRankingSubwayLineQuery(trimmedKeyword),
      });

      setRankingRegions(response.rankings);
      setRankingStatus(response.rankings.length > 0 ? "success" : "error");
    } catch {
      setHasRequestError(true);
      setRankingRegions([]);
      setRankingStatus("error");
    }
  }, []);

  useEffect(() => {
    let shouldIgnore = false;

    initializeCurrentLocation();

    const loadMapRegions = async () => {
      const storedSession = getStoredSession();
      const [regions] = await Promise.all([
        getHomeMapRegions({
          session_id: storedSession?.sessionId,
        }),
        state === "error" ? Promise.resolve() : loadRankingRegions(),
      ]);

      if (!shouldIgnore) {
        setMapRegions(regions);
      }
    };

    void loadMapRegions();

    return () => {
      shouldIgnore = true;
    };
  }, [initializeCurrentLocation, loadRankingRegions, state]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadRankingRegions(query.trim() || undefined);
  };

  const handleClearSearch = () => {
    setQuery("");
    void loadRankingRegions();
  };

  const handleDetailClick = (regionCode: string) => {
    router.push(createRegionDetailRoute(regionCode));
  };

  const handleMapClick = (regionCode: string) => {
    router.push(`${ROUTES.home}?region=${regionCode}&focus=region`);
  };

  const removeCompareItem = (id: string) => {
    removeStoredCompareItem(id);
  };

  const handleMapRegionSelect = useCallback(
    (region: MapRegionFeature) => {
      router.push(`${ROUTES.home}?region=${region.region_code}`);
    },
    [router],
  );

  if (hasRequestError) {
    return (
      <PageError
        theme="responsive"
        activeItem="ranking"
        onRetry={() => void loadRankingRegions(query)}
      />
    );
  }

  return (
    <main className="min-h-dvh bg-gray-800 desktop:min-h-[768px] desktop:min-w-[1024px] desktop:bg-white">
      <section className="desktop:hidden">
        <div className="flex h-dvh flex-col overflow-hidden bg-gray-800 text-white">
          <MobileHeader onBack={() => router.back()} />

          <div className="flex min-h-0 flex-1 flex-col px-4 pb-8">
            <h1 className="typo-head1-m-24 mb-4 shrink-0 text-pri-500">
              서울 노른자 랭킹
            </h1>
            <RankingSearch
              desktop={false}
              isError={isError}
              onClear={handleClearSearch}
              onSubmit={handleSubmit}
              query={query}
              setQuery={setQuery}
            />

            {rankingStatus === "loading" ? (
              <LoadingMessage className="flex-1" />
            ) : isError ? (
              <ErrorMessage className="flex-1" showIcon={false} />
            ) : (
              <ListScrollArea
                className="mt-5 flex-1"
                contentClassName="flex flex-col gap-6 pb-16"
                ref={mobileScrollRef}
              >
                {rankingRegions.map((region) => (
                  <RankingCard
                    key={region.region_code}
                    onDetailClick={() => handleDetailClick(region.region_code)}
                    onMapClick={() => handleMapClick(region.region_code)}
                    region={region}
                    theme="dark"
                  />
                ))}
              </ListScrollArea>
            )}
          </div>

          {!isError && rankingRegions.length > 0 && (
            <FloatingActionButton
              className="fixed right-4 bottom-6 z-20"
              onClick={() =>
                mobileScrollRef.current?.scrollTo({
                  top: 0,
                  behavior: "smooth",
                })
              }
              variant="up"
            />
          )}
        </div>
      </section>

      <section className="hidden h-dvh min-h-[768px] overflow-hidden desktop:flex">
        <MenuBar activeItem="ranking" className="h-full" />

        <div
          data-toast-map-area
          className="relative min-w-0 flex-1 overflow-hidden"
        >
          <RankingMap
            center={mapCenter}
            centerUpdateKey={mapCenterUpdateKey}
            currentLocation={currentLocation}
            compareItems={compareItems}
            isSidePanelOpen={isSidePanelOpen}
            onCompare={() => router.push(ROUTES.compare)}
            onCurrentLocationClick={moveToCurrentLocation}
            onRemoveCompareItem={removeCompareItem}
            onRegionSelect={handleMapRegionSelect}
            onViewportChange={updateViewport}
            regions={mapRegions}
            zoom={zoom}
          />

          <SidePanel
            className="absolute inset-y-0 left-0 z-20"
            contentClassName="!gap-0"
            onOpenChange={setIsSidePanelOpen}
            open={isSidePanelOpen}
            surfaceClassName="!bg-gray-50 !shadow-none"
            toggleClassName="!bg-gray-50 hover:!bg-gray-100 active:!bg-gray-200"
          >
            <div className="flex h-full w-full flex-col bg-gray-50 px-4 py-5">
              <RankingSearch
                desktop
                isError={isError}
                onClear={handleClearSearch}
                onSubmit={handleSubmit}
                query={query}
                setQuery={setQuery}
              />

              {rankingStatus === "loading" ? (
                <LoadingMessage className="flex-1" />
              ) : isError ? (
                <ErrorMessage className="flex-1" showIcon />
              ) : (
                <ListScrollArea
                  className="mt-7 flex-1"
                  contentClassName="flex flex-col gap-3"
                >
                  {rankingRegions.map((region) => (
                    <RankingCard
                      key={region.region_code}
                      onDetailClick={() =>
                        handleDetailClick(region.region_code)
                      }
                      onMapClick={() => handleMapClick(region.region_code)}
                      region={region}
                      theme="light"
                    />
                  ))}
                </ListScrollArea>
              )}
            </div>
          </SidePanel>
        </div>
      </section>
    </main>
  );
}

interface MobileHeaderProps {
  onBack: () => void;
}

function MobileHeader({ onBack }: MobileHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center px-1">
      <BackButton className="text-white" onClick={onBack} />
    </header>
  );
}

interface RankingSearchProps {
  desktop: boolean;
  isError: boolean;
  onClear: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  query: string;
  setQuery: (query: string) => void;
}

function RankingSearch({
  desktop,
  isError,
  onClear,
  onSubmit,
  query,
  setQuery,
}: RankingSearchProps) {
  return (
    <form className="w-full shrink-0" onSubmit={onSubmit} role="search">
      <Search
        aria-label="지역구 또는 지하철 호선 검색"
        className="max-w-none"
        onChange={(event) => setQuery(event.target.value)}
        onClear={onClear}
        placeholder="지역구, 지하철 호선"
        state={isError ? "focus" : "default"}
        surface={desktop ? "gray-100" : "gray"}
        value={query}
      />
    </form>
  );
}

interface RankingCardProps {
  onDetailClick: () => void;
  onMapClick: () => void;
  region: RankingRegionItem;
  theme: "dark" | "light";
}

function RankingCard({
  onDetailClick,
  onMapClick,
  region,
  theme,
}: RankingCardProps) {
  return (
    <RegionCard
      averageRent={formatRentAmount(region.average_monthly_rent)}
      categoryScores={region.scores}
      className="!max-w-none"
      destinationLabel="수유역까지"
      districtName={region.sigungu_name}
      onDetailClick={onDetailClick}
      onMapClick={onMapClick}
      rank={region.rank}
      regionName={region.region_name}
      theme={theme}
      travelTime={
        region.commute_minutes === null
          ? "상관없음"
          : formatCommuteMinutes(region.commute_minutes)
      }
      variant="similar"
    />
  );
}

interface LoadingMessageProps {
  className?: string;
}

/**
 * @component LoadingMessage
 *
 * @param {LoadingMessageProps} props - 추가 className입니다.
 * @returns {JSX.Element} - 랭킹 목록 로딩 상태 문구입니다.
 * @example <LoadingMessage className="flex-1" />
 * @author 목소연
 */
function LoadingMessage({ className = "" }: LoadingMessageProps) {
  return (
    <div
      className={`flex items-center justify-center text-center typo-body1-m-15 text-gray-500 ${className}`}
      role="status"
    >
      랭킹을 불러오고 있어요.
    </div>
  );
}

interface ErrorMessageProps {
  className?: string;
  showIcon: boolean;
}

function ErrorMessage({ className = "", showIcon }: ErrorMessageProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 text-center ${className}`}
      role="status"
    >
      {showIcon && (
        <IcErrorQuestion
          aria-hidden="true"
          className="size-[72px]"
          focusable="false"
        />
      )}
      <p className="typo-body1-m-15 text-gray-500">
        잘못된 범위를 검색했어요.
        <br />
        지하철 호선이나 지역구를 검색해주세요.
      </p>
    </div>
  );
}

interface RankingMapProps {
  center: MapCenter;
  centerUpdateKey: number;
  compareItems: CompareBarItem[];
  currentLocation: MapCenter | null;
  isSidePanelOpen: boolean;
  regions: MapRegionFeature[];
  zoom: number;
  onCompare: () => void;
  onCurrentLocationClick: () => void;
  onRemoveCompareItem: (id: string) => void;
  onRegionSelect: (region: MapRegionFeature) => void;
  onViewportChange: (viewport: { center: MapCenter; zoom: number }) => void;
}

function RankingMap({
  center,
  centerUpdateKey,
  compareItems,
  currentLocation,
  isSidePanelOpen,
  onCompare,
  onCurrentLocationClick,
  onRemoveCompareItem,
  onRegionSelect,
  onViewportChange,
  regions,
  zoom,
}: RankingMapProps) {
  return (
    <div aria-label="랭킹 지역 지도" className="absolute inset-0">
      <NaverMapCanvas
        center={center}
        centerUpdateKey={centerUpdateKey}
        currentLocation={currentLocation}
        onRegionSelect={onRegionSelect}
        onViewportChange={onViewportChange}
        regions={regions}
        zoom={zoom}
      />

      <CompareBar
        className={`absolute bottom-10 z-10 max-w-[328px] rounded-lg px-2 py-1 shadow-[2px_4px_4px_rgb(0_0_0/10%)] transition-[left] duration-300 ease-out ${
          isSidePanelOpen
            ? "left-[calc(50%+218px)] -translate-x-1/2"
            : "left-1/2 -translate-x-1/2"
        }`}
        items={compareItems}
        onCompareClick={onCompare}
        onRemoveItem={onRemoveCompareItem}
      />
      <FloatingActionButton
        className="absolute right-5 bottom-5 z-30"
        size="l"
        onClick={onCurrentLocationClick}
        variant="location"
      />
    </div>
  );
}

/**
 * @function formatCommuteMinutes
 *
 * @param {number} minutes - 통근 소요 시간입니다.
 * @returns {string} - 랭킹 카드에 표시할 시간 문자열입니다.
 * @example formatCommuteMinutes(100)
 * @author 목소연
 */
function formatCommuteMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}분`;
  }

  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;

  return restMinutes > 0 ? `${hours}시간 ${restMinutes}분` : `${hours}시간`;
}

/**
 * @function formatRentAmount
 *
 * @param {number | null} rent - 평균 월세 값입니다.
 * @returns {string} - 랭킹 카드에 표시할 평균 월세 문구입니다.
 * @example formatRentAmount(56)
 * @note 월세 값이 없으면 0으로 대체하지 않습니다.
 * @author 목소연
 */
function formatRentAmount(rent: number | null): string {
  return typeof rent === "number" && Number.isFinite(rent)
    ? `${Math.round(rent)}만 원`
    : "데이터 없음";
}

const SUBWAY_LINE_ALIAS_MAP: Record<string, string> = {
  "gtx-a": "GTX-A",
  gtxa: "GTX-A",
  공항철도: "공항철도",
  공항철도1: "공항철도",
  공항철도1호선: "공항철도",
  김포: "김포",
  김포골드라인: "김포",
  수인분당: "수인분당",
  수인분당선: "수인분당",
  신림: "신림",
  신림선: "신림",
  신분당: "신분당",
  신분당선: "신분당",
  에버라인: "용인에버",
  에버라인선: "용인에버",
  용인에버: "용인에버",
  우이신설: "우이신설",
  우이신설선: "우이신설",
  의정부: "의정부",
  의정부선: "의정부",
  인천1: "인천 1",
  인천1호선: "인천 1",
  인천2: "인천 2",
  인천2호선: "인천 2",
};

/**
 * @function createRankingSubwayLineQuery
 *
 * @param {string | undefined} keyword - 랭킹 검색창 입력값입니다.
 * @returns {RankingsRequest["subway_line"]} - 백엔드 노선 필터에 맞춘 지하철 호선 query입니다.
 * @example createRankingSubwayLineQuery("신분당선")
 * @note 검색어는 keyword로 그대로 보내고, 호선형 입력일 때만 명시적 subway_line을 함께 전달합니다.
 * @author 목소연
 */
function createRankingSubwayLineQuery(
  keyword?: string,
): RankingsRequest["subway_line"] {
  const normalizedKeyword = keyword?.trim().replace(/\s/g, "");

  if (!normalizedKeyword) {
    return undefined;
  }

  const numberLineMatch = normalizedKeyword.match(/^0?([1-9])호?선?$/);

  if (numberLineMatch) {
    return numberLineMatch[1];
  }

  return SUBWAY_LINE_ALIAS_MAP[normalizedKeyword.toLowerCase()];
}
