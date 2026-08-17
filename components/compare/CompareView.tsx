"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import CompareResultChip from "@/components/common/CompareResultChip";
import MenuBar from "@/components/common/MenuBar";
import Tooltip from "@/components/common/Tooltip";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcErrorX from "@/src/assets/icon/ic_error_x.svg";
import IcShare from "@/src/assets/icon/ic_share.svg";
import { ROUTES } from "@/src/lib/routes";

interface RegionComparison {
  id: string;
  name: string;
  score: number;
  travelTime: number;
  averageRent: number;
}

interface ComparisonMetric {
  key: keyof Pick<RegionComparison, "score" | "travelTime" | "averageRent">;
  label: string;
  suffix: string;
}

export type CompareRegionCount = 0 | 1 | 2 | 3;

const INITIAL_REGIONS: RegionComparison[] = [
  {
    id: "myeongdong",
    name: "명동",
    score: 82,
    travelTime: 52,
    averageRent: 100,
  },
  {
    id: "suyu",
    name: "수유동",
    score: 82,
    travelTime: 91,
    averageRent: 100,
  },
  {
    id: "itaewon",
    name: "이태원동",
    score: 82,
    travelTime: 23,
    averageRent: 100,
  },
];

const METRICS: ComparisonMetric[] = [
  { key: "score", label: "노른 점수", suffix: "점" },
  {
    key: "travelTime",
    label: "강남역까지 소요 시간",
    suffix: "분",
  },
  {
    key: "averageRent",
    label: "평균 월세",
    suffix: "만원",
  },
];

const CATEGORY_WINNERS = [
  {
    label: "교통",
    winner: "수유동",
    description:
      "출퇴근 시간 밀집도와 버스 정류장 개수를 기반으로 대중교통이 얼마나 편리한지를 나타내요.",
  },
  {
    label: "생활 편의",
    winner: "명동",
    description:
      "편의시설과 생활 인프라의 접근성을 바탕으로 일상생활이 얼마나 편리한지를 나타내요.",
  },
  {
    label: "안전",
    winner: "이태원동",
    description:
      "치안 시설과 신고 데이터를 바탕으로 지역의 생활 안전 수준을 나타내요.",
  },
  {
    label: "소음",
    winner: "이태원동",
    description:
      "생활·교통 소음 관련 데이터를 바탕으로 주거 환경의 정숙도를 나타내요.",
  },
] as const;

const EMPTY_SLOT_COUNT = 3;

const HIGHLIGHT_REGION_BY_COUNT: Record<
  CompareRegionCount,
  Partial<Record<ComparisonMetric["key"], string>>
> = {
  0: {},
  1: {},
  2: {
    score: "myeongdong",
    travelTime: "itaewon",
    averageRent: "myeongdong",
  },
  3: {
    score: "suyu",
    travelTime: "itaewon",
    averageRent: "myeongdong",
  },
};

/**
 * @component CompareView
 * @returns {JSX.Element} 선택한 지역들의 핵심 지표와 AI 요약을 비교하는 화면입니다.
 * @author 송은지
 */
export default function CompareView({
  regionCount = 3,
}: {
  regionCount?: CompareRegionCount;
}) {
  const router = useRouter();
  const regions =
    regionCount === 2
      ? [INITIAL_REGIONS[0], INITIAL_REGIONS[2]]
      : INITIAL_REGIONS.slice(0, regionCount);

  const openRegionOnMap = (regionId: string) => {
    router.push(`${ROUTES.home}?region=${encodeURIComponent(regionId)}`);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: "노른 지역 비교",
        text: `${regions.map((region) => region.name).join(", ")} 비교 결과`,
        url: window.location.href,
      });
      return;
    }

    await navigator.clipboard.writeText(window.location.href);
  };

  return (
    <div className="min-h-dvh bg-gray-800 text-white desktop:flex desktop:min-w-[1024px]">
      <MenuBar
        activeItem="compare"
        className="hidden h-dvh min-h-0 desktop:sticky desktop:top-0 desktop:flex"
        theme="dark"
      />

      <main className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-12 items-center bg-gray-800 px-1 desktop:hidden">
          <button
            aria-label="이전 페이지로 이동"
            className="flex size-11 items-center justify-center"
            onClick={() => router.back()}
            type="button"
          >
            <IcBack aria-hidden="true" className="size-6 stroke-white" />
          </button>
        </header>

        <div className="mx-auto flex w-full flex-1 flex-col px-4 pb-24 pt-4 desktop:w-[908px] desktop:max-w-none desktop:px-0 desktop:pb-24 desktop:pt-10">
          <div className="grid flex-1 content-start gap-10 desktop:grid-cols-[410px_410px] desktop:gap-[88px]">
            <section aria-label="지역별 주요 지표 비교" className="min-w-0">
              <CompareChips
                onSelect={openRegionOnMap}
                regionCount={regionCount}
                regions={regions}
              />
              <div className="mt-6 grid gap-4 desktop:mt-8">
                {METRICS.map((metric) => (
                  <ComparisonRow
                    key={metric.key}
                    metric={metric}
                    regionCount={regionCount}
                    regions={regions}
                  />
                ))}
              </div>
            </section>

            {regions.length > 1 ? (
              <section className="grid content-start gap-10 desktop:gap-12">
                <CategorySummary regionCount={regionCount} />
                <AiSummary regionCount={regionCount} />
              </section>
            ) : (
              <EmptyComparisonPanel />
            )}
          </div>

          <CompareActions
            canCompare={regions.length > 1}
            onBrowse={() => router.push(ROUTES.home)}
            onHome={() => router.push(ROUTES.home)}
            onShare={handleShare}
          />
        </div>
      </main>
    </div>
  );
}

function CompareChips({
  onSelect,
  regionCount,
  regions,
}: {
  onSelect: (regionId: string) => void;
  regionCount: CompareRegionCount;
  regions: RegionComparison[];
}) {
  const slotCount = regionCount === 2 ? 2 : EMPTY_SLOT_COUNT;
  const slots = Array.from({ length: slotCount }, (_, index) =>
    regions[index] ? { region: regions[index], empty: false } : { empty: true },
  );

  return (
    <div
      className={`grid gap-2 ${regionCount === 2 ? "grid-cols-2" : "grid-cols-3"}`}
    >
      {slots.map((slot, index) =>
        slot.region ? (
          <CompareResultChip
            aria-label={`${slot.region.name} 지도에서 보기`}
            className="w-full min-w-0"
            key={slot.region.id}
            label={slot.region.name}
            onClick={() => onSelect(slot.region!.id)}
          />
        ) : (
          <CompareResultChip
            className="w-full min-w-0"
            empty
            key={`empty-${index}`}
            label={`${index + 1}번째 지역`}
          />
        ),
      )}
    </div>
  );
}

function ComparisonRow({
  metric,
  regionCount,
  regions,
}: {
  metric: ComparisonMetric;
  regionCount: CompareRegionCount;
  regions: RegionComparison[];
}) {
  const columnCount = regionCount === 2 ? 2 : EMPTY_SLOT_COUNT;
  const highlightedRegionId =
    HIGHLIGHT_REGION_BY_COUNT[regionCount][metric.key];

  return (
    <div className="grid gap-1">
      <h2 className="flex h-8 items-center justify-center rounded bg-gray-700 px-2 typo-body1-r-15">
        {metric.label}
      </h2>
      <div
        className={`grid h-10 ${regionCount === 2 ? "grid-cols-2" : "grid-cols-3"}`}
      >
        {Array.from({ length: columnCount }, (_, index) => {
          const region = regions[index];
          const value = region?.[metric.key];
          const isBest = region?.id === highlightedRegionId;
          const valueClassName =
            value === undefined
              ? "typo-body1-sb-15"
              : `typo-body1-m-15 ${isBest ? "text-pri-500" : "text-white"}`;

          return (
            <span
              className={`flex items-center justify-center ${valueClassName}`}
              key={region?.id ?? `empty-${index}`}
              style={
                value === undefined
                  ? { color: "var(--color-white)" }
                  : undefined
              }
            >
              {value === undefined ? "?" : `${value}${metric.suffix}`}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function CategorySummary({ regionCount }: { regionCount: CompareRegionCount }) {
  const categories = CATEGORY_WINNERS.map((category) => ({
    ...category,
    winner:
      regionCount === 2 && category.label === "교통"
        ? "이태원동"
        : category.winner,
  }));

  return (
    <section aria-labelledby="category-summary-title">
      <h2 className="mb-4 typo-head2-m-20" id="category-summary-title">
        카테고리별 Top 1
      </h2>
      <dl className="grid gap-1">
        {categories.map((category) => (
          <div
            className="flex h-11 items-center justify-between"
            key={category.label}
          >
            <dt className="flex items-center">
              <span className="typo-body1-r-15">{category.label}</span>
              <Tooltip
                autoHideDuration={null}
                content={category.description}
                triggerLabel={`${category.label} 설명 보기`}
                variant="light"
              />
            </dt>
            <dd className="rounded bg-gray-700 px-2 py-1 typo-body1-r-15">
              {category.winner}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function AiSummary({ regionCount }: { regionCount: CompareRegionCount }) {
  return (
    <section aria-labelledby="ai-summary-title">
      <h2 className="mb-5 typo-head2-m-20" id="ai-summary-title">
        AI 비교 요약
      </h2>
      <div className="grid gap-2 text-gray-300 typo-body1-r-15">
        <p>
          {regionCount === 2 ? "두" : "세"} 지역 모두 교통 접근성이 매우
          뛰어나요.
        </p>
        <p>
          다만, 명동은 상업지구 밀집으로 생활편의가 높지만 주거비 부담이 큰
          반면, 수유동은 주거비 대비 인프라 밸런스가 좋아 가성비를 중시하는
          직장인에게 더 추천해요.
        </p>
      </div>
    </section>
  );
}

function EmptyComparisonPanel() {
  return (
    <section className="flex min-h-56 flex-col items-center justify-center px-6 text-center desktop:min-h-[400px] desktop:rounded-xl desktop:bg-gray-700">
      <IcErrorX
        aria-hidden="true"
        className="mb-5 hidden size-14 desktop:block"
      />
      <p className="text-gray-300 typo-body1-r-15">
        아직 비교할 동네가 없어요.
        <br />
        관심 있는 동네를 비교함에 담아보세요.
      </p>
    </section>
  );
}

function CompareActions({
  canCompare,
  onBrowse,
  onHome,
  onShare,
}: {
  canCompare: boolean;
  onBrowse: () => void;
  onHome: () => void;
  onShare: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-gray-800 px-4 pb-6 pt-2 desktop:left-[84px] desktop:px-0 desktop:pb-8">
      <div className="mx-auto flex w-full gap-2 desktop:w-[572px]">
        {canCompare ? (
          <>
            <Button
              aria-label="비교 결과 다운로드"
              size="l"
              state="icon"
              variant="outline"
            />
            <Button
              aria-label="비교 결과 공유"
              leftIcon={
                <IcShare
                  aria-hidden="true"
                  className="size-5 stroke-current"
                  stroke="currentColor"
                  strokeWidth={1.2}
                />
              }
              onClick={onShare}
              size="l"
              state="icon"
              variant="outline"
            />
            <Button
              className="min-w-0 flex-1"
              leftIcon={null}
              onClick={onHome}
              rightIcon={null}
              size="l"
              variant="pri"
            >
              홈으로
            </Button>
          </>
        ) : (
          <Button
            className="w-full"
            leftIcon={null}
            onClick={onBrowse}
            rightIcon={null}
            size="l"
            variant="pri"
          >
            동네 둘러보기
          </Button>
        )}
      </div>
    </div>
  );
}
