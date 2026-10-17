"use client";

import DocumentScrollbar from "@/components/common/DocumentScrollbar";
import { useEffect, useMemo, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import type { CompareBarItem } from "@/components/common/CompareBar";
import CompareResultChip from "@/components/common/CompareResultChip";
import DownloadIcon from "@/components/common/DownloadIcon";
import ImageSaveDialog from "@/components/common/ImageSaveDialog";
import ScrollArea from "@/components/common/ScrollArea";
import MenuBar from "@/components/common/MenuBar";
import PageError from "@/components/common/PageError";
import SharedResultErrorView from "@/components/common/SharedResultErrorView";
import ShareIcon from "@/components/common/ShareIcon";
import Tooltip from "@/components/common/Tooltip";
import CustomLoadingView from "@/components/custom/CustomLoadingView";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import { createComparison, getComparison } from "@/src/apis/comparison";
import ErrorIcon from "@/components/common/ErrorIcon";
import { hasApiBaseUrl } from "@/src/lib/api";
import { COLORS } from "@/src/lib/colors";
import {
  COMPARISON_METRICS,
  EMPTY_SLOT_COUNT,
  getBestComparisonRegionIds,
} from "@/src/lib/comparison";
import {
  downloadElementAsImage,
  type ImageSaveData,
} from "@/src/lib/downloadElementAsImage";
import { formatHousingCost, getHousingCostLabel } from "@/src/lib/housing";
import {
  createComparisonShareRoute,
  createFocusedRegionRoute,
  ROUTES,
} from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import { getComparisonShareTitle } from "@/src/lib/sharePreview";
import { shareResult } from "@/src/lib/shareResult";
import type {
  ComparisonCategory,
  ComparisonMetric,
  ComparisonPageStatus,
  ComparisonRegion,
  CompareRegionCount,
} from "@/src/types/comparison";

export type CompareViewProps = {
  regionCount?: CompareRegionCount;
  sharedResultId?: string;
};

const COMPARISON_CATEGORY_META: ComparisonCategory[] = [
  {
    key: "traffic",
    label: "교통",
    winnerRegionName: "",
    description:
      "출퇴근 시간 밀집도와 버스 정류장 개수를 기반으로 대중교통이 얼마나 편리한지를 나타내요.",
  },
  {
    key: "convenience",
    label: "생활 편의",
    winnerRegionName: "",
    description:
      "편의시설과 생활 인프라의 접근성을 바탕으로 일상생활이 얼마나 편리한지를 나타내요.",
  },
  {
    key: "safety",
    label: "안전",
    winnerRegionName: "",
    description:
      "치안 시설과 신고 데이터를 바탕으로 지역의 생활 안전 수준을 나타내요.",
  },
  {
    key: "noise",
    label: "소음",
    winnerRegionName: "",
    description:
      "생활·교통 소음 관련 데이터를 바탕으로 주거 환경의 정숙도를 나타내요.",
  },
];

const DEFAULT_COMPARISON_TARGET_STATION_NAME = "강남역";

/**
 * @component CompareView
 * @description 비교함에 담긴 지역들의 핵심 지표와 AI 요약을 비교하는 화면입니다.
 * @param {CompareViewProps} props - 비교 페이지 설정입니다.
 * @returns {JSX.Element}
 * @author 목소연
 */
export default function CompareView({
  regionCount = 3,
  sharedResultId,
}: CompareViewProps) {
  const router = useRouter();
  const captureRef = useRef<HTMLDivElement | null>(null);
  const [imageToSave, setImageToSave] = useState<ImageSaveData | null>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [imageSaveError, setImageSaveError] = useState(false);
  const compareItems = useCompareItems((state) => state.items);
  const hasCompareItemsHydrated = useCompareItems((state) => state.hasHydrated);
  const sourceCompareItems = sharedResultId ? null : compareItems;
  const isResultSourceReady = sharedResultId ? true : hasCompareItemsHydrated;
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<ComparisonPageStatus>({
    state: "loading",
    error: null,
    data: null,
  });

  useEffect(() => {
    let active = true;
    const loadComparison = async () => {
      if (!isResultSourceReady) {
        return;
      }

      try {
        if (sharedResultId) {
          const data = await getComparison(sharedResultId);
          if (active) {
            setStatus({
              state: data.regions.length > 1 ? "success" : "empty",
              error: null,
              data,
            });
          }
          return;
        }

        const storedSession = getStoredSession();
        const regionCodes = sourceCompareItems?.map((item) => item.id) ?? [];

        if (regionCodes.length < 2) {
          if (active)
            setStatus({
              state: "empty",
              error: null,
              data: createEmptyComparisonData(),
            });
          return;
        }

        const comparison = await createComparison({
          session_id: storedSession?.sessionId,
          region_codes: regionCodes,
        });
        const result = await getComparison(comparison.comparison_id);
        const data = hasApiBaseUrl()
          ? result
          : hydrateComparisonRegionLabels(result, sourceCompareItems ?? []);

        if (active)
          setStatus({
            state: "success",
            error: null,
            data,
          });
      } catch (error) {
        if (active)
          setStatus({
            state: "error",
            error: error instanceof Error ? error : new Error("Unknown error"),
            data: null,
          });
      }
    };

    void loadComparison();
    return () => {
      active = false;
    };
  }, [sourceCompareItems, isResultSourceReady, reloadKey, sharedResultId]);

  const regions = status.data?.regions ?? [];
  const targetStationName =
    status.data?.target_station?.station_name ??
    DEFAULT_COMPARISON_TARGET_STATION_NAME;
  const metrics = useMemo(
    () =>
      COMPARISON_METRICS.map((metric) =>
        metric.key === "commute_minutes"
          ? {
              ...metric,
              label: `${targetStationName}까지 소요 시간`,
            }
          : metric,
      ),
    [targetStationName],
  );

  const openRegionOnMap = (regionCode: string) => {
    router.push(
      getStoredSession()
        ? createFocusedRegionRoute(regionCode)
        : ROUTES.splash,
    );
  };
  const goHome = () =>
    router.push(getStoredSession() ? ROUTES.home : ROUTES.splash);

  const handleShare = async () => {
    if (status.state !== "success") return;

    const regionNames = regions.map((region) => region.region_name);
    await shareResult({
      title: getComparisonShareTitle(regionNames),
      message: `${regionNames.join("·")} 중 어디가 더 좋을까? 비교 결과 같이 봐줘.`,
      url: `${window.location.origin}${createComparisonShareRoute(status.data.comparison_id)}`,
    });
  };

  const handleDownloadImage = async () => {
    if (!captureRef.current || isSavingImage) {
      return;
    }

    setImageSaveError(false);
    setIsSavingImage(true);
    try {
      await downloadElementAsImage({
        backgroundColor: COLORS.gray[800],
        element: captureRef.current,
        fileName: `noroon-compare-${createCompareDownloadDateStamp()}.png`,
        onMobileImageReady: setImageToSave,
        padding: window.innerWidth >= 1024 ? 32 : 20,
      });
    } catch (error) {
      console.error("비교 결과 이미지 저장에 실패했습니다.", error);
      setImageSaveError(true);
    } finally {
      setIsSavingImage(false);
    }
  };

  if (status.state === "loading") {
    return (
      <CustomLoadingView
        activeMenuItem="compare"
        message="노른자 동네를 꼼꼼히 비교 중이에요"
        mobileMessage={"노른자 동네를\n꼼꼼히 비교 중이에요"}
        redirectToResults={false}
      />
    );
  }

  if (status.state === "error") {
    if (sharedResultId) {
      return (
        <SharedResultErrorView
          error={status.error}
          onHome={goHome}
          onRetry={() => {
            setStatus({ state: "loading", data: null, error: null });
            setReloadKey((key) => key + 1);
          }}
        />
      );
    }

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

  const canCompare = status.state === "success" && regions.length > 1;
  const slotCount = canCompare
    ? regions.length
    : regionCount === 2
      ? 2
      : EMPTY_SLOT_COUNT;

  return (
    <div
      data-browser-theme="dark"
      className="h-dvh overflow-hidden bg-gray-800 text-white desktop:flex desktop:h-auto desktop:min-h-dvh desktop:min-w-[1024px] desktop:overflow-visible"
    >
      <DocumentScrollbar theme="dark" />
      <MenuBar
        activeItem="compare"
        className="hidden h-dvh min-h-0 desktop:sticky desktop:top-0 desktop:flex"
        theme="dark"
      />

      <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col desktop:h-auto desktop:min-h-dvh">
        <header className="sticky top-0 z-20 flex h-12 shrink-0 items-center bg-gray-800 px-1 desktop:hidden">
          <BackButton className="text-white" onClick={() => router.back()} />
        </header>

        <ScrollArea

          variant="overlay"
          className="mb-[88px] flex-1 desktop:mb-0 desktop:contents"
          viewportClassName="desktop:contents"
          contentClassName="min-h-full flex flex-col desktop:contents"
          showScrollbar={false}
        >
          <div className="mx-auto flex w-full flex-1 flex-col px-4 pb-2 pt-4 desktop:min-h-dvh desktop:w-[908px] desktop:max-w-none desktop:justify-start desktop:gap-10 desktop:px-0 desktop:pb-0 desktop:pt-10">
            <div className={canCompare ? "contents" : "contents desktop:flex desktop:flex-1 desktop:items-center"}>
            <div
              className={`grid flex-1 content-start gap-10 desktop:content-stretch desktop:items-start desktop:grid-cols-[404px_404px] desktop:gap-[100px] ${!canCompare ? "desktop:h-[min(600px,calc(100dvh-160px))] desktop:min-h-fit desktop:w-full desktop:flex-none" : ""}`}
              ref={captureRef}
            >
              <section aria-label="지역별 주요 지표 비교" className="min-w-0">
                <CompareChips
                  onSelect={openRegionOnMap}
                  regions={regions}
                  slotCount={slotCount}
                />
                <div className="mt-6 grid gap-4">
                  {metrics.map((metric) => (
                    <ComparisonRow
                      key={metric.key}
                      metric={metric}
                      regions={regions}
                      slotCount={slotCount}
                    />
                  ))}
                </div>
              </section>

              {canCompare ? (
                <section className="grid content-start gap-10">
                  <CategorySummary data={status.data} />
                  <AiSummary summary={status.data.ai_summary} />
                </section>
              ) : (
                <EmptyComparisonPanel />
              )}
            </div>
            </div>

            <CompareActions
              canCompare={canCompare}
              onDownload={handleDownloadImage}
              onBrowse={goHome}
              onHome={goHome}
              onShare={handleShare}
            />
          </div>
        </ScrollArea>
      </main>
      <ImageSaveDialog
        error={imageSaveError}
        image={imageToSave}
        loading={isSavingImage}
        onClose={() => {
          setImageToSave(null);
          setImageSaveError(false);
        }}
      />
    </div>
  );
}

interface CompareChipsProps {
  onSelect: (regionCode: string) => void;
  regions: ComparisonRegion[];
  slotCount: number;
}

function CompareChips({ onSelect, regions, slotCount }: CompareChipsProps) {
  const slots = Array.from({ length: slotCount }, (_, index) =>
    regions[index] ? { region: regions[index], empty: false } : { empty: true },
  );

  return (
    <div
      className={`grid gap-2 desktop:gap-4 ${slotCount === 2 ? "grid-cols-2" : "grid-cols-3"}`}
    >
      {slots.map((slot, index) =>
        slot.region ? (
          <CompareResultChip
            aria-label={`${slot.region.region_name} 지도에서 보기`}
            className="w-full min-w-0"
            key={slot.region.region_code}
            label={slot.region.region_name}
            onClick={() => onSelect(slot.region!.region_code)}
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
  regions: ComparisonRegion[];
  slotCount: number;
}

function ComparisonRow({ metric, regions, slotCount }: ComparisonRowProps) {
  const highlightedRegionCodes = getBestComparisonRegionIds(regions, metric);
  const metricLabel =
    metric.key === "housing_cost" && regions[0]
      ? getHousingCostLabel(regions[0].housing_cost.contract_type)
      : metric.label;

  return (
    <div className="grid gap-1">
      <h2 className="flex h-8 items-center justify-center rounded bg-gray-700 px-2 text-center typo-body1-r-15">
        {metricLabel}
      </h2>
      <div
        className={`grid h-10 ${slotCount === 2 ? "grid-cols-2" : "grid-cols-3"}`}
      >
        {Array.from({ length: slotCount }, (_, index) => {
          const region = regions[index];
          const value = region?.[metric.key];
          const displayValue =
            metric.key === "housing_cost"
              ? formatHousingCost(region?.housing_cost, "정보 없음")
              : value;
          const isBest =
            region !== undefined &&
            highlightedRegionCodes.includes(region.region_code);
          const valueClassName =
            value === undefined
              ? "typo-body1-sb-15 text-white"
              : `typo-body1-m-15 ${isBest ? "text-pri-500" : "text-white"}`;

          return (
            <span
              className={`flex items-center justify-center ${valueClassName}`}
              key={region?.region_code ?? `empty-${index}`}
            >
              {value === undefined
                ? "?"
                : value === null
                  ? "정보 없음"
                  : `${displayValue}${metric.suffix}`}
            </span>
          );
        })}
      </div>
    </div>
  );
}

interface CategorySummaryProps {
  data: NonNullable<ComparisonPageStatus["data"]>;
}

function CategorySummary({ data }: CategorySummaryProps) {
  const [openCategory, setOpenCategory] = useState<
    ComparisonCategory["key"] | null
  >(null);

  return (
    <section aria-labelledby="category-summary-title">
      <h2 className="mb-4 typo-head2-m-20" id="category-summary-title">
        카테고리별 Top 1
      </h2>
      <dl className="grid gap-1">
        {COMPARISON_CATEGORY_META.map((category) => (
          <div
            className="flex h-11 items-center justify-between gap-4"
            key={category.key}
          >
            <dt className="flex min-w-0 items-center">
              <span className="typo-body1-r-15">{category.label}</span>
              <Tooltip
                autoHideDuration={null}
                content={category.description}
                open={openCategory === category.key}
                onOpenChange={(isOpen) => {
                  setOpenCategory((current) =>
                    isOpen
                      ? category.key
                      : current === category.key
                        ? null
                        : current,
                  );
                }}
                triggerLabel={`${category.label} 설명 보기`}
                variant="light"
              />
            </dt>
            <dd className="shrink-0 rounded bg-gray-700 px-2 py-1 text-white typo-body1-r-15">
              {data.category_top_regions[category.key] ?? "-"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

interface AiSummaryProps {
  summary: string | null;
}

function AiSummary({ summary }: AiSummaryProps) {
  const paragraphs = summary?.split("\n").filter(Boolean) ?? [];

  return (
    <section aria-labelledby="ai-summary-title">
      <h2 className="mb-5 typo-head2-m-20" id="ai-summary-title">
        AI 비교 요약
      </h2>
      <div className="grid gap-2 text-gray-300 typo-body1-r-15 desktop:gap-3">
        {paragraphs.length === 0 && <p>비교 요약 정보가 없어요.</p>}
        {paragraphs.map((paragraph) => (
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
  if (state === "error")
    return <PageError activeItem="compare" theme="dark" onRetry={onRetry} />;

  return (
    <div
      data-browser-theme="dark"
      className="min-h-dvh bg-gray-800 text-white desktop:flex desktop:min-w-[1024px]"
    >
      <DocumentScrollbar theme="dark" />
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
        <p className="text-gray-300 typo-body1-r-15">
          비교 결과를 불러오는 중입니다.
        </p>
      </main>
    </div>
  );
}

function EmptyComparisonPanel() {
  return (
    <section className="flex min-h-56 flex-col items-center justify-center px-6 text-center desktop:h-full desktop:max-h-[600px] desktop:min-h-0 desktop:py-10 desktop:rounded-xl desktop:bg-gray-700">
      <ErrorIcon
        variant="x-dark"
        className="hidden desktop:mb-2.5 desktop:flex"
      />
      <p className="text-gray-300 typo-body1-r-15 desktop:typo-body1-m-15">
        아직 비교할 동네가 없어요.
        <br />
        관심 있는 동네를 비교함에 담아보세요.
      </p>
    </section>
  );
}

interface CompareActionsProps {
  canCompare: boolean;
  onDownload: () => void;
  onBrowse: () => void;
  onHome: () => void;
  onShare: () => void;
}

function CompareActions({
  canCompare,
  onDownload,
  onBrowse,
  onHome,
  onShare,
}: CompareActionsProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 bg-gray-800 px-4 pb-6 pt-2 desktop:static desktop:shrink-0 desktop:px-0 desktop:pb-5 desktop:pt-3">
      <div className="mx-auto flex w-full gap-2 desktop:w-[572px]">
        {canCompare ? (
          <>
            <Button
              aria-label="비교 결과 다운로드"
              leftIcon={<DownloadIcon size={20} />}
              onClick={onDownload}
              size="l"
              state="icon"
              variant="outline"
            />
            <Button
              aria-label="비교 결과 공유"
              leftIcon={<ShareIcon />}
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

/**
 * @function createCompareDownloadDateStamp
 *
 * @returns {string} - 비교 결과 이미지 파일명에 사용할 날짜/시간 문자열입니다.
 * @example createCompareDownloadDateStamp()
 * @author 목소연
 */
function createCompareDownloadDateStamp(): string {
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("ko-KR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .format(now)
    .replaceAll(". ", "")
    .replace(".", "");
  const timePart = new Intl.DateTimeFormat("ko-KR", {
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    second: "2-digit",
  })
    .format(now)
    .replaceAll(":", "");

  return `${datePart}-${timePart}`;
}

/**
 * @function createEmptyComparisonData
 *
 * @returns {ComparisonResponse} - 비교함이 비어 있을 때 API 호출 없이 사용할 empty 상태 데이터입니다.
 * @example createEmptyComparisonData()
 * @note 실제 API는 2~3개 지역만 허용하므로 비어 있는 비교함 상태는 클라이언트에서 처리합니다.
 * @author 목소연
 */
function createEmptyComparisonData(): NonNullable<
  ComparisonPageStatus["data"]
> {
  return {
    ai_summary: "",
    category_top_regions: {},
    comparison_id: "empty",
    contract_type: "monthly",
    target_station: null,
    expires_at: null,
    regions: [],
  };
}

/**
 * @function hydrateComparisonRegionLabels
 *
 * @param {NonNullable<ComparisonPageStatus["data"]>} data - 비교 결과 응답입니다.
 * @param {CompareBarItem[]} compareItems - 비교함에 담긴 지역 상태입니다.
 * @returns {NonNullable<ComparisonPageStatus["data"]>} - 비교함 라벨이 반영된 비교 결과입니다.
 * @example hydrateComparisonRegionLabels(data, compareItems)
 * @note mock 응답에 없는 region_code도 실제 비교함에 담은 지역명으로 시연할 수 있게 보정합니다.
 * @author 목소연
 */
function hydrateComparisonRegionLabels(
  data: NonNullable<ComparisonPageStatus["data"]>,
  compareItems: CompareBarItem[],
): NonNullable<ComparisonPageStatus["data"]> {
  const labelMap = new Map(compareItems.map((item) => [item.id, item.label]));
  const hydratedRegions = data.regions.map((region) => ({
    ...region,
    region_name: labelMap.get(region.region_code) ?? region.region_name,
  }));

  return {
    ...data,
    regions: hydratedRegions,
    category_top_regions: createCategoryTopRegions(hydratedRegions),
  };
}

function createCategoryTopRegions(
  regions: ComparisonRegion[],
): NonNullable<ComparisonPageStatus["data"]>["category_top_regions"] {
  return COMPARISON_CATEGORY_META.reduce<
    NonNullable<ComparisonPageStatus["data"]>["category_top_regions"]
  >((topRegions, category) => {
    const bestRegion = regions.reduce<ComparisonRegion | undefined>(
      (best, region) => {
        if (!best) {
          return region;
        }

        const currentScore = region.scores[category.key] ?? 0;
        const bestScore = best.scores[category.key] ?? 0;

        return currentScore > bestScore ? region : best;
      },
      undefined,
    );

    return {
      ...topRegions,
      [category.key]: bestRegion?.region_name ?? "-",
    };
  }, {});
}

export type { CompareRegionCount };
