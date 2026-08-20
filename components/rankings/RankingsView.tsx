"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import AreaChip from "@/components/common/AreaChip";
import CompareBar from "@/components/common/CompareBar";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import LocationMarker from "@/components/common/LocationMarker";
import MenuBar from "@/components/common/MenuBar";
import RegionCard from "@/components/common/RegionCard";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import { getRecommendation } from "@/src/apis/recommendation";
import {
  MAP_CHIPS,
  RANKING_MAP_ALT,
  RANKING_MAP_IMAGE_PATH,
  RANKING_PAGE_TITLE,
  RANKING_SEARCH_ARIA_LABEL,
  RANKING_SEARCH_ERROR_MESSAGE,
  RANKING_SEARCH_PLACEHOLDER,
} from "@/src/lib/ranking";
import type {
  RankingPageState,
  RankingPageStatus,
  RecommendationRegion,
} from "@/src/types/recommendation";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import { ROUTES } from "@/src/lib/routes";

interface RankingsViewProps {
  state: RankingPageState;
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
        aria-label={RANKING_SEARCH_ARIA_LABEL}
        className="max-w-none"
        onChange={(event) => setQuery(event.target.value)}
        placeholder={RANKING_SEARCH_PLACEHOLDER}
        state={isError ? "fill" : "default"}
        surface={desktop ? "gray-100" : "gray"}
        value={query}
      />
    </form>
  );
}

/**
 * @component RankingsView
 *
 * @param {RankingsViewProps} props - 랭킹 기본/오류 화면 상태입니다.
 * @returns {JSX.Element} - 모바일과 데스크탑에 적응하는 서울 노른자 랭킹입니다.
 * @author 송은지
 */
export default function RankingsView({ state }: RankingsViewProps) {
  const router = useRouter();
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(state === "error" ? "명일동" : "");
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [status, setStatus] = useState<RankingPageStatus>({
    state: state as RankingPageState,
    loading: false,
    error: null,
    data: null,
    query,
  });

  // Mock 데이터 로드
  useEffect(() => {
    const initialQuery = state === "error" ? "명일동" : "";

    const loadData = async () => {
      try {
        setStatus((prev) => ({ ...prev, loading: true }));
        // TODO: query를 기반으로 실제 API 호출
        const data = await getRecommendation("default_recommendation");

        if (data.regions.length === 0) {
          setStatus({
            state: "empty",
            loading: false,
            error: null,
            data: null,
            query: initialQuery,
          });
        } else {
          setStatus({
            state: "default",
            loading: false,
            error: null,
            data,
            query: initialQuery,
          });
        }
      } catch (error) {
        setStatus({
          state: "error",
          loading: false,
          error: error instanceof Error ? error : new Error("Unknown error"),
          data: null,
          query: initialQuery,
        });
      }
    };

    loadData();
  }, [state]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // TODO: 실제 검색 기능 구현
    router.push(query.trim() ? "/rankings/error" : "/rankings/default");
  };

  const handleDetailClick = () => router.push(ROUTES.regionDetail);
  const handleMapClick = () => router.push(`${ROUTES.home}?region=suyu`);

  const regions = status.data?.regions ?? [];
  const isError = status.state === "error";

  return (
    <main className="min-h-dvh bg-gray-800 desktop:min-h-[768px] desktop:min-w-[1024px] desktop:bg-white">
      <div className="desktop:hidden">
        <div
          className="h-dvh overflow-y-auto bg-gray-800 text-white"
          ref={mobileScrollRef}
        >
          <MobileHeader onBack={() => router.back()} />
          <section className="flex min-h-[calc(100dvh-48px)] flex-col px-4 pb-8">
            <h1 className="mb-3 typo-head1-m-24 text-pri-500">
              {RANKING_PAGE_TITLE}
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
                {regions.map((region) => (
                  <RankingCard
                    key={region.id}
                    onDetailClick={handleDetailClick}
                    onMapClick={handleMapClick}
                    region={region}
                    theme="dark"
                  />
                ))}
              </div>
            )}
          </section>

          {!isError && regions.length > 0 && (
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
      </div>

      <div className="hidden h-dvh min-h-[768px] overflow-hidden desktop:flex">
        <MenuBar activeItem="ranking" className="h-full" />
        <SidePanel
          className="z-20"
          contentClassName="!gap-7 !px-4 !py-5"
          onOpenChange={setIsSidePanelOpen}
          open={isSidePanelOpen}
          surfaceClassName="!bg-gray-50 !shadow-none"
          toggleClassName="!bg-gray-50 hover:!bg-gray-100 active:!bg-gray-200"
        >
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
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {regions.map((region) => (
                <RankingCard
                  key={region.id}
                  onDetailClick={handleDetailClick}
                  onMapClick={handleMapClick}
                  region={region}
                  theme="light"
                />
              ))}
            </div>
          )}
        </SidePanel>

        <RankingMap onCompare={() => router.push(ROUTES.compare)} />
      </div>
    </main>
  );
}

interface RankingCardProps {
  onDetailClick: () => void;
  onMapClick: () => void;
  region: RecommendationRegion;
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
      averageRent={region.averageRent ?? "정보 없음"}
      categoryScores={region.categoryScores}
      className="!max-w-none"
      destinationLabel={region.destinationLabel ?? "정보 없음"}
      districtName={region.districtName}
      onDetailClick={onDetailClick}
      onMapClick={onMapClick}
      rank={region.rank}
      regionName={region.regionName}
      theme={theme}
      travelTime={region.travelTime ?? "정보 없음"}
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
      <p className="typo-body1-m-15 text-white desktop:text-gray-500">
        {RANKING_SEARCH_ERROR_MESSAGE}
      </p>
    </div>
  );
}

interface RankingMapProps {
  onCompare: () => void;
}

function RankingMap({ onCompare }: RankingMapProps) {
  return (
    <section aria-label="랭킹 지역 지도" className="relative min-w-0 flex-1">
      <Image
        alt={RANKING_MAP_ALT}
        className="object-cover object-right"
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 520px), 0px"
        src={RANKING_MAP_IMAGE_PATH}
      />

      <LocationMarker
        aria-hidden="true"
        className="absolute top-[43.5%] left-[19%]"
      />

      {MAP_CHIPS.map(({ className, label }) => (
        <AreaChip
          className={`absolute ${className}`}
          key={label}
          label={label}
        />
      ))}

      <CompareBar
        className="absolute bottom-10 left-1/2 max-w-[328px] -translate-x-1/2 rounded-lg px-2 py-1 shadow-[2px_4px_4px_rgb(0_0_0/10%)]"
        items={[{ id: "apgujeong", label: "압구정" }]}
        onCompareClick={onCompare}
      />
      <FloatingActionButton
        className="absolute right-5 bottom-11"
        variant="location"
      />
    </section>
  );
}
