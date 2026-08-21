"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Button from "@/components/common/Button";
import CompareResultChip from "@/components/common/CompareResultChip";
import MenuBar from "@/components/common/MenuBar";
import Tooltip from "@/components/common/Tooltip";
import { getComparison } from "@/src/apis/comparison";
import {
  EMPTY_SLOT_COUNT,
  getBestComparisonRegionId,
} from "@/src/lib/comparison";
import type {
  ComparisonCategory,
  ComparisonMetric,
  ComparisonPageStatus,
  ComparisonRegion,
  CompareRegionCount,
} from "@/src/types/comparison";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcErrorX from "@/src/assets/icon/ic_error_x.svg";
import IcShare from "@/src/assets/icon/ic_share.svg";
import { ROUTES } from "@/src/lib/routes";

export type CompareViewProps = {
  regionCount?: CompareRegionCount;
};

/**
 * @component CompareView
 * @description 선택한 지역들의 핵심 지표와 AI 요약을 비교하는 화면입니다.
 * @param {CompareViewProps} props - 비교 페이지 설정
 * @returns {JSX.Element}
 * @author 송은지
 */
export default function CompareView({ regionCount = 3 }: CompareViewProps) {
  const router = useRouter();
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<ComparisonPageStatus>({
    state: "loading",
    error: null,
    data: null,
  });

  // Mock 데이터 로드
  useEffect(() => {
    const loadData = async () => {
      try {
        // TODO: 실제 comparison_id를 받아 API 호출
        const data = await getComparison(`default_comparison_${regionCount}`);
        const { regions } = data;

        if (regions.length === 0) {
          setStatus({
            state: "empty",
            error: null,
            data: { ...data, regions },
          });
        } else {
          setStatus({
            state: "success",
            error: null,
            data: { ...data, regions },
          });
        }
      } catch (error) {
        setStatus({
          state: "error",
          error: error instanceof Error ? error : new Error("Unknown error"),
          data: null,
        });
      }
    };

    loadData();
  }, [regionCount, reloadKey]);

  const regions = status.data?.regions ?? [];
  const metrics = status.data?.metrics ?? [];
  const categories = status.data?.categories ?? [];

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

  if (status.state === "loading") {
    return <ComparisonStateView state="loading" />;
  }

  if (status.state === "error") {
    return (
      <ComparisonStateView
        onRetry={() => {
          setStatus({ state: "loading", data: null, error: null });
          setReloadKey((key) => key + 1);
        }}
        state="error"
      />
    );
  }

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
            className="flex h-11 w-9 items-center justify-center text-white"
            onClick={() => router.back()}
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

        <div className="mx-auto flex w-full flex-1 flex-col px-4 pb-24 pt-4 desktop:w-[908px] desktop:max-w-none desktop:px-0 desktop:pb-[100px] desktop:pt-10">
          <div className="grid flex-1 content-start gap-10 desktop:grid-cols-[404px_404px] desktop:gap-[100px]">
            <section aria-label="지역별 주요 지표 비교" className="min-w-0">
              <CompareChips
                onSelect={openRegionOnMap}
                regionCount={regionCount}
                regions={regions}
              />
              <div className="mt-6 grid gap-4">
                {metrics.map((metric) => (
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
              <section className="grid content-start gap-10">
                <CategorySummary categories={categories} regions={regions} />
                <AiSummary summary={status.data.summary} />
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

interface CompareChipsProps {
  onSelect: (regionId: string) => void;
  regionCount: CompareRegionCount;
  regions: ComparisonRegion[];
}

function CompareChips({ onSelect, regionCount, regions }: CompareChipsProps) {
  const slotCount = regionCount === 2 ? 2 : EMPTY_SLOT_COUNT;
  const slots = Array.from({ length: slotCount }, (_, index) =>
    regions[index] ? { region: regions[index], empty: false } : { empty: true },
  );

  return (
    <div
      className={`grid gap-2 ${regions.length === 3 ? "desktop:gap-4" : ""} ${regionCount === 2 ? "grid-cols-2" : "grid-cols-3"}`}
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

interface ComparisonRowProps {
  metric: ComparisonMetric;
  regionCount: CompareRegionCount;
  regions: ComparisonRegion[];
}

function ComparisonRow({ metric, regionCount, regions }: ComparisonRowProps) {
  const columnCount = regionCount === 2 ? 2 : EMPTY_SLOT_COUNT;
  const highlightedRegionId =
    metric.bestRegionId ?? getBestComparisonRegionId(regions, metric);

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

interface CategorySummaryProps {
  categories: ComparisonCategory[];
  regions: ComparisonRegion[];
}

function CategorySummary({ categories, regions }: CategorySummaryProps) {
  const visibleRegionIds = new Set(regions.map((region) => region.id));
  const displayCategories = categories.filter((category) =>
    visibleRegionIds.has(category.winnerRegionId),
  );

  return (
    <section aria-labelledby="category-summary-title">
      <h2 className="mb-4 typo-head2-m-20" id="category-summary-title">
        카테고리별 Top 1
      </h2>
      <dl className="grid gap-1">
        {displayCategories.map((category) => (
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
              {regions.find((region) => region.id === category.winnerRegionId)
                ?.name ?? "-"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface AiSummaryProps {
  summary: string[];
}

function AiSummary({ summary }: AiSummaryProps) {
  return (
    <section aria-labelledby="ai-summary-title">
      <h2 className="mb-5 typo-head2-m-20" id="ai-summary-title">
        AI 비교 요약
      </h2>
      <div className="grid gap-2 text-gray-300 typo-body1-r-15">
        {summary.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

interface ComparisonStateViewProps {
  onRetry?: () => void;
  state: "loading" | "error";
}

function ComparisonStateView({ onRetry, state }: ComparisonStateViewProps) {
  return (
    <div className="min-h-dvh bg-gray-800 text-white desktop:flex desktop:min-w-[1024px]">
      <MenuBar
        activeItem="compare"
        className="hidden h-dvh min-h-0 desktop:sticky desktop:top-0 desktop:flex"
        theme="dark"
      />
      <main
        aria-live="polite"
        className="flex min-h-dvh min-w-0 flex-1 flex-col items-center justify-center gap-6 px-4 text-center"
        role="status"
      >
        {state === "error" && (
          <IcErrorX aria-hidden="true" className="size-14" />
        )}
        <p className="text-gray-300 typo-body1-r-15">
          {state === "loading"
            ? "비교 결과를 불러오는 중입니다."
            : "비교 결과를 불러올 수 없습니다."}
        </p>
        {state === "error" && onRetry && (
          <Button onClick={onRetry} size="l" variant="pri">
            다시 시도
          </Button>
        )}
      </main>
    </div>
  );
}

function EmptyComparisonPanel() {
  return (
    <section className="flex min-h-56 flex-col items-center justify-center px-6 text-center desktop:h-[533px] desktop:min-h-0 desktop:rounded-xl desktop:bg-gray-700">
      <IcErrorX
        aria-hidden="true"
        className="hidden desktop:mb-2.5 desktop:block desktop:size-[100px]"
      />
      <p className="text-gray-300 typo-body1-r-15">
        아직 비교할 동네가 없어요.
        <br />
        관심 있는 동네를 비교함에 담아보세요.
      </p>
    </section>
  );
}

interface CompareActionsProps {
  canCompare: boolean;
  onBrowse: () => void;
  onHome: () => void;
  onShare: () => void;
}

function CompareActions({
  canCompare,
  onBrowse,
  onHome,
  onShare,
}: CompareActionsProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-gray-800 px-4 pb-6 pt-2 desktop:left-[84px] desktop:px-0 desktop:pb-10 desktop:pt-3">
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

export type { CompareRegionCount };
