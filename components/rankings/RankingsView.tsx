"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import CompareBar, {
  type CompareBarItem,
} from "@/components/common/CompareBar";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import MenuBar from "@/components/common/MenuBar";
import RegionCard from "@/components/common/RegionCard";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import NaverMapCanvas from "@/components/home/NaverMapCanvas";
import {
  useMapViewport,
  type MapCenter,
} from "@/providers/MapViewportProvider";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import { getHomeMapRegions } from "@/src/lib/regions";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { MapRegionFeature } from "@/src/types/region";
import type { RankingRegionItem } from "@/src/types/ranking";

export type RankingPageState = "default" | "error";

interface RankingsViewProps {
  state: RankingPageState;
}

const RANKING_REGIONS: readonly RankingRegionItem[] = [
  {
    rank: 1,
    region_code: "1174010700",
    region_name: "암사동",
    sigungu_name: "강동구",
    score: 82,
    average_monthly_rent: 56,
    commute_minutes: 100,
    scores: { traffic: 43, convenience: 58, safety: 58, noise: 82 },
  },
  {
    rank: 2,
    region_code: "1130510300",
    region_name: "수유동",
    sigungu_name: "강북구",
    score: 80,
    average_monthly_rent: 52,
    commute_minutes: 98,
    scores: { traffic: 41, convenience: 56, safety: 54, noise: 80 },
  },
  {
    rank: 3,
    region_code: "1121510700",
    region_name: "화양동",
    sigungu_name: "광진구",
    score: 78,
    average_monthly_rent: 68,
    commute_minutes: 72,
    scores: { traffic: 61, convenience: 64, safety: 52, noise: 78 },
  },
  {
    rank: 4,
    region_code: "1159010200",
    region_name: "상도동",
    sigungu_name: "동작구",
    score: 77,
    average_monthly_rent: 60,
    commute_minutes: 83,
    scores: { traffic: 48, convenience: 55, safety: 62, noise: 77 },
  },
  {
    rank: 5,
    region_code: "1144012300",
    region_name: "망원동",
    sigungu_name: "마포구",
    score: 76,
    average_monthly_rent: 74,
    commute_minutes: 69,
    scores: { traffic: 59, convenience: 68, safety: 51, noise: 76 },
  },
  {
    rank: 6,
    region_code: "1120011500",
    region_name: "성수동",
    sigungu_name: "성동구",
    score: 75,
    average_monthly_rent: 82,
    commute_minutes: 65,
    scores: { traffic: 66, convenience: 72, safety: 55, noise: 75 },
  },
  {
    rank: 7,
    region_code: "1144012400",
    region_name: "연남동",
    sigungu_name: "마포구",
    score: 74,
    average_monthly_rent: 78,
    commute_minutes: 74,
    scores: { traffic: 57, convenience: 70, safety: 50, noise: 74 },
  },
  {
    rank: 8,
    region_code: "1165010100",
    region_name: "방배동",
    sigungu_name: "서초구",
    score: 73,
    average_monthly_rent: 88,
    commute_minutes: 58,
    scores: { traffic: 69, convenience: 62, safety: 63, noise: 73 },
  },
  {
    rank: 9,
    region_code: "1171010100",
    region_name: "잠실동",
    sigungu_name: "송파구",
    score: 72,
    average_monthly_rent: 92,
    commute_minutes: 54,
    scores: { traffic: 73, convenience: 78, safety: 57, noise: 72 },
  },
  {
    rank: 10,
    region_code: "1153010200",
    region_name: "구로동",
    sigungu_name: "구로구",
    score: 71,
    average_monthly_rent: 58,
    commute_minutes: 91,
    scores: { traffic: 46, convenience: 53, safety: 49, noise: 71 },
  },
] as const;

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
  const compareItems = useCompareItems((state) => state.items);
  const removeStoredCompareItem = useCompareItems((state) => state.removeItem);
  const isError = state === "error";

  useEffect(() => {
    let shouldIgnore = false;

    initializeCurrentLocation();

    const loadMapRegions = async () => {
      const storedSession = getStoredSession();
      const regions = await getHomeMapRegions({
        session_id: storedSession?.sessionId,
      });

      if (!shouldIgnore) {
        setMapRegions(regions);
      }
    };

    void loadMapRegions();

    return () => {
      shouldIgnore = true;
    };
  }, [initializeCurrentLocation]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // TODO: 실제 검색 기능 구현
    router.push(query.trim() ? "/rankings/error" : "/rankings/default");
  };

  const handleDetailClick = (regionCode: string) => {
    router.push(`/regions/${regionCode}`);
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

  return (
    <main className="min-h-dvh bg-gray-800 desktop:min-h-[768px] desktop:min-w-[1024px] desktop:bg-white">
      <section className="desktop:hidden">
        <div
          className="h-dvh overflow-y-auto bg-gray-800 text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          ref={mobileScrollRef}
        >
          <MobileHeader onBack={() => router.back()} />

          <div className="flex min-h-[calc(100dvh-48px)] flex-col px-4 pb-8">
            <h1 className="typo-head1-m-24 mb-4 text-pri-500">
              서울 노른자 랭킹
            </h1>
            <RankingSearch
              desktop={false}
              isError={isError}
              onSubmit={handleSubmit}
              query={query}
              setQuery={setQuery}
            />

            {isError ? (
              <ErrorMessage className="flex-1" showIcon={false} />
            ) : (
              <div className="mt-5 flex flex-col gap-6 pb-16">
                {RANKING_REGIONS.map((region) => (
                  <RankingCard
                    key={region.region_code}
                    onDetailClick={() => handleDetailClick(region.region_code)}
                    onMapClick={() => handleMapClick(region.region_code)}
                    region={region}
                    theme="dark"
                  />
                ))}
              </div>
            )}
          </div>

          {!isError && RANKING_REGIONS.length > 0 && (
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

        <div className="relative min-w-0 flex-1 overflow-hidden">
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
                onSubmit={handleSubmit}
                query={query}
                setQuery={setQuery}
              />

              {isError ? (
                <ErrorMessage className="flex-1" showIcon />
              ) : (
                <div className="mt-7 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {RANKING_REGIONS.map((region) => (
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
                </div>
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
    <header className="flex h-12 items-center px-1">
      <button
        aria-label="뒤로가기"
        className="flex h-11 w-9 items-center justify-center text-white"
        onClick={onBack}
        type="button"
      >
        <IcBack
          aria-hidden="true"
          className="size-5 stroke-current"
          focusable="false"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </button>
    </header>
  );
}

interface RankingSearchProps {
  desktop: boolean;
  isError: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  query: string;
  setQuery: (query: string) => void;
}

function RankingSearch({
  desktop,
  isError,
  onSubmit,
  query,
  setQuery,
}: RankingSearchProps) {
  return (
    <form className="w-full" onSubmit={onSubmit} role="search">
      <Search
        aria-label="지역구 또는 지하철 호선 검색"
        className="max-w-none"
        onChange={(event) => setQuery(event.target.value)}
        onClear={() => setQuery("")}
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
      averageRent={`${region.average_monthly_rent}만 원`}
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
        className="absolute right-5 bottom-11 z-10"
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
