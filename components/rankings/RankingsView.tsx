"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import AreaChip from "@/components/common/AreaChip";
import CompareBar from "@/components/common/CompareBar";
import FloatingActionButton from "@/components/common/FloatingActionButton";
import LocationMarker from "@/components/common/LocationMarker";
import MenuBar from "@/components/common/MenuBar";
import RegionCard from "@/components/common/RegionCard";
import Search from "@/components/common/Search";
import SidePanel from "@/components/common/SidePanel";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcErrorQuestion from "@/src/assets/icon/ic_error_question.svg";
import { ROUTES } from "@/src/lib/routes";

export type RankingPageState = "default" | "error";

interface RankingsViewProps {
  state: RankingPageState;
}

interface RankingRegion {
  id: string;
  rank: number;
  regionName: string;
  districtName: string;
}

const RANKING_REGIONS: readonly RankingRegion[] = [
  { id: "amsa", rank: 1, regionName: "암사동", districtName: "강동구" },
  { id: "suyu", rank: 2, regionName: "수유동", districtName: "강북구" },
  { id: "hwayang", rank: 3, regionName: "화양동", districtName: "광진구" },
  { id: "sangdo", rank: 4, regionName: "상도동", districtName: "동작구" },
  { id: "mangwon", rank: 5, regionName: "망원동", districtName: "마포구" },
  { id: "seongsu", rank: 6, regionName: "성수동", districtName: "성동구" },
  { id: "yeonnam", rank: 7, regionName: "연남동", districtName: "마포구" },
  { id: "bangbae", rank: 8, regionName: "방배동", districtName: "서초구" },
  { id: "jamsil", rank: 9, regionName: "잠실동", districtName: "송파구" },
  { id: "guro", rank: 10, regionName: "구로동", districtName: "구로구" },
] as const;

const CATEGORY_SCORES = {
  traffic: 43,
  convenience: 58,
  safety: 58,
  noise: 82,
} as const;

const MAP_CHIPS = [
  { label: "쌍문 3동", className: "left-[35%] top-[15%]" },
  { label: "창 2동", className: "right-[7%] top-[45%]" },
  { label: "번 1동", className: "left-[36%] top-[72%]" },
] as const;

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
  const isError = state === "error";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push(query.trim() ? "/rankings/error" : "/rankings/default");
  };

  const handleDetailClick = () => router.push(ROUTES.regionDetail);
  const handleMapClick = () => router.push(`${ROUTES.home}?region=suyu`);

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

          {!isError && (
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
              {RANKING_REGIONS.map((region) => (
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
        placeholder="지역구, 지하철 호선"
        state={isError ? "fill" : "default"}
        surface={desktop ? "gray-100" : "gray"}
        value={query}
      />
    </form>
  );
}

interface RankingCardProps {
  onDetailClick: () => void;
  onMapClick: () => void;
  region: RankingRegion;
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
      averageRent="56만 원"
      categoryScores={CATEGORY_SCORES}
      className="!max-w-none"
      destinationLabel="수유역까지"
      districtName={region.districtName}
      onDetailClick={onDetailClick}
      onMapClick={onMapClick}
      rank={region.rank}
      regionName={region.regionName}
      theme={theme}
      travelTime="1시간 40분"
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
        잘못된 범위를 검색했어요.
        <br />
        지하철 호선이나 지역구를 검색해주세요.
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
        alt="서울 강북구 수유동 일대 지도"
        className="object-cover object-right"
        fill
        priority
        sizes="(min-width: 1024px) calc(100vw - 520px), 0px"
        src="/images/ranking-map.png"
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
