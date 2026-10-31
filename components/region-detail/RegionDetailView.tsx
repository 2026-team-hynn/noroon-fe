"use client";

import DocumentScrollbar from "@/components/common/DocumentScrollbar";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import CompareBar from "@/components/common/CompareBar";
import DetailCard from "@/components/common/DetailCard";
import EggScore from "@/components/common/EggScore";
import { TOAST_DURATION_MS } from "@/components/common/Toast";
import Tooltip from "@/components/common/Tooltip";
import ScrollArea from "@/components/common/ScrollArea";
import MenuBar from "@/components/common/MenuBar";
import PageError from "@/components/common/PageError";
import PopupModal from "@/components/common/PopupModal";
import RegionCard from "@/components/common/RegionCard";
import StaticRegionMap from "@/components/common/StaticRegionMap";
import StationTag from "@/components/common/StationTag";
import TabBar from "@/components/common/TabBar";
import TagButton from "@/components/common/TagButton";
import { useCompareItems } from "@/providers/CompareItemsProvider";
import CompareNoticeToast, { type CompareNoticeReason } from "@/components/common/CompareNoticeToast";
import IcNext from "@/src/assets/icon/ic_next.svg";
import {
  getOnboardingSetup,
  getStoredOnboardingDetail,
} from "@/src/lib/onboarding";
import {
  getMapRegionBoundary,
  getRegionAnalysis,
  getRegionDetail,
} from "@/src/lib/regions";
import {
  formatHousingBudget,
  formatHousingCost,
  getHousingCostLabel,
  orderRentHousingTypesByData,
  type RentHousingType,
} from "@/src/lib/housing";
import {
  createMapDirectionLinks,
  getStationCoordinate,
} from "@/src/lib/map-directions";
import {
  createFocusedRegionRoute,
  createRegionDetailRoute,
  ROUTES,
  type RegionDetailOrigin,
} from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { OnboardingDetailResponse } from "@/src/types/onboarding";
import type {
  MapBoundary,
  RegionAnalysisCategory,
  RegionAnalysisMetric,
  RegionAnalysisResponse,
  RegionDetailResponse,
  RegionDemographics,
  RegionSimilarItem,
} from "@/src/types/region";
import type {
  HousingCost,
  HousingCostByHousingType,
} from "@/src/types/housing";

import {
  getYouthPolicies,
  isYouthPolicyRegion,
  YOUTH_POLICY_CATEGORIES,
  type YouthPolicyCategory,
} from "@/src/lib/youthHousing";

import HousingCostEmptyState from "./HousingCostEmptyState";
import RentDistributionChart from "./RentDistributionChart";
import YouthPolicyCard from "./YouthPolicyCard";

type DetailTab = "rent" | "score" | "similar" | "policy";

interface RegionDetailViewProps {
  regionId: string;
  origin: RegionDetailOrigin;
  initialTab?: string;
}

type ScoreCategory = "교통" | "생활편의" | "안전" | "소음" | "인구특성";

type ScoreAnalysisCategory = Exclude<ScoreCategory, "인구특성">;

type ScoreAnalysisMap = Partial<
  Record<ScoreAnalysisCategory, RegionAnalysisResponse>
>;

interface PopulationAgeGroupView {
  backgroundClassName: string;
  label: string;
  ratio: number;
}

interface PopulationMetricView {
  label: string;
  tone: "high" | "low";
  value: string;
}

interface ScoreComparisonView {
  colorClassName: string;
  label: string;
  score: number;
  textClassName: string;
}

interface ScoreMetricView {
  description?: string;
  label: string;
  tone: "high" | "low";
  value: string;
}

const LOWER_IS_BETTER_METRICS = new Set([
  "출퇴근시간대버스이용혼잡도",
  "피해침수발생건수",
  "대규모공사장수",
  "소음진동민원발생수",
]);

const SCORE_METRIC_DESCRIPTIONS: Record<string, string> = {
  출퇴근시간대버스이용혼잡도:
    "출퇴근 시간대에 버스 이용객이 얼마나 집중되는지를 나타내요.",
  지하철역접근성:
    "접근하기 쉬운 지하철 역과 호선수가 얼마나 많은지를 나타내요.",
  식당수: "동일 면적 당 식당 수가 얼마나 많은지를 나타내요.",
  편의시설수: "동일 면적 당 편의시설 수가 얼마나 많은지를 나타내요.",
  의료시설수: "동일 면적 당 의료시설 수가 얼마나 많은지를 나타내요.",
  여가및교육시설수:
    "동일 면적 당 여가 시설 혹은 교육시설 수가 얼마나 많은지를 나타내요.",
  CCTV수: "해당 지역에 설치된 CCTV가 얼마나 많은지를 나타내요.",
  피해침수발생건수:
    "최근 5년 동안 해당 지역에서 침수로 인한 피해가 발생한 건수를 나타내요",
  대규모공사장수:
    "최근 5년 동안 해당 지역에 대규모 공사장이 얼마나 많이 생기고 있는지를 나타내요.",
  소음진동민원발생수:
    "최근 5년 동안 해당 지역에서 발생한 소음·진동 관련 민원이 얼마나 많은지를 나타내요.",
};

function createDetailTabs(
  contractType: "jeonse" | "monthly",
  hasYouthPolicy: boolean,
) {
  return [
    { label: getHousingCostLabel(contractType), value: "rent" },
    { label: "세부 점수", value: "score" },
    { label: "유사 지역", value: "similar" },
    ...(hasYouthPolicy ? [{ label: "지원정책", value: "policy" }] : []),
  ];
}

const POPULATION_AGE_BACKGROUND_CLASSES = [
  "bg-gray-500",
  "bg-gray-600",
  "bg-gray-700",
  "bg-gray-600",
  "bg-gray-500",
] as const;

const SCORE_CATEGORY_API_MAP: Record<
  ScoreAnalysisCategory,
  RegionAnalysisCategory
> = {
  교통: "traffic",
  생활편의: "convenience",
  안전: "safety",
  소음: "noise",
};

function scrollToAnchor(anchor: HTMLElement | null): number {
  return window.requestAnimationFrame(() => {
    if (!anchor) return;
    const desktop = window.matchMedia("(min-width: 64rem)").matches;
    const page = anchor.closest<HTMLElement>('[data-page="region-detail"]');
    const header = page?.querySelector<HTMLElement>("[data-detail-header]");
    const offset = desktop && header
      ? header.getBoundingClientRect().height
      : parseFloat(getComputedStyle(anchor).scrollMarginTop) || 0;

    // Use the current header size for both sticky positioning and the scroll target.
    if (desktop && page && header) {
      page.style.setProperty("--detail-header-height", `${offset}px`);
    }
    window.scrollTo({
      top: Math.max(0, window.scrollY + anchor.getBoundingClientRect().top - offset),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  });
}

/**
 * @function getStationLines
 *
 * @param {string[]} lines - API에서 받은 지하철 노선 목록입니다.
 * @returns {string[]} - StationTag에 전달할 노선 목록입니다.
 * @example getStationLines(["2호선", "8호선"])
 * @note StationTag에서 백엔드 호선 문자열을 alias로 매핑하고, 미지원 노선은 회색 칩으로 표시합니다.
 * @author 목소연
 */
function getStationLines(lines: string[]): string[] {
  return lines;
}

/**
 * @component RegionDetailView
 *
 * @param {RegionDetailViewProps} props - 상세 조회할 지역 코드와 진입 메뉴입니다.
 * @returns {JSX.Element} 지역 상세 정보와 비교 기능을 제공하는 반응형 화면입니다.
 * @example <RegionDetailView regionId="1174010700" origin="home" />
 * @author 목소연
 */
export default function RegionDetailView({
  regionId,
  origin,
  initialTab,
}: RegionDetailViewProps) {
  const router = useRouter();
  const requestedTab: DetailTab = initialTab === "policy" ? "policy" : "rent";
  const [selectedTab, setActiveTab] = useState<DetailTab>(requestedTab);
  const [openModal, setOpenModal] = useState<"map" | "estate" | null>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const [regionDetail, setRegionDetail] = useState<RegionDetailResponse | null>(
    null,
  );
  const [regionBoundary, setRegionBoundary] = useState<MapBoundary | null>(
    null,
  );
  const [onboardingSetup, setOnboardingSetup] =
    useState<OnboardingDetailResponse | null>(null);
  const [scoreAnalyses, setScoreAnalyses] = useState<ScoreAnalysisMap>({});
  const [populationAnalysis, setPopulationAnalysis] =
    useState<RegionAnalysisResponse | null>(null);
  const [housingAnalysis, setHousingAnalysis] =
    useState<RegionAnalysisResponse | null>(null);
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);
  const footerRef = useRef<HTMLElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const hasYouthPolicy = regionDetail ? isYouthPolicyRegion(regionDetail) : false;
  // 지원정책 데이터가 없는 지역에서 policy 탭이 요청되면 기본 탭을 보여줍니다.
  const activeTab: DetailTab =
    selectedTab === "policy" && regionDetail && !hasYouthPolicy
      ? "rent"
      : selectedTab;
  const previousActiveTabRef = useRef<DetailTab>(requestedTab);
  const compareItems = useCompareItems((state) => state.items);
  const addStoredCompareItem = useCompareItems((state) => state.addItem);
  const removeStoredCompareItem = useCompareItems((state) => state.removeItem);
  const isCompareBarOpen = compareItems.length > 0;
  const [compareLimitToastKey, setCompareLimitToastKey] = useState(0);
  const [compareNoticeReason, setCompareNoticeReason] = useState<CompareNoticeReason>("limit");

  useEffect(() => {
    if (!compareLimitToastKey) return;
    const timer = window.setTimeout(() => setCompareLimitToastKey(0), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [compareLimitToastKey]);

  const addCurrentRegion = () => {
    if (!regionDetail) {
      return;
    }

    if (useCompareItems.getState().items.some((item) => item.id === regionDetail.region_code)) {
      setCompareNoticeReason("duplicate");
      setCompareLimitToastKey((key) => key + 1);
      return;
    }

    const hasAdded = addStoredCompareItem({
      id: regionDetail.region_code,
      label: regionDetail.region_name,
    });
    if (!hasAdded) {
      setCompareNoticeReason("limit");
      setCompareLimitToastKey((key) => key + 1);
    }
  };

  const removeCompareItem = (id: string) => {
    removeStoredCompareItem(id);
  };

  const goToComparison = () => {
    router.push(ROUTES.compare);
  };

  const handleTabChange = (value: string) => {
    if (value === activeTab) {
      scrollToAnchor(tabBarRef.current);

      return;
    }

    setActiveTab(value as DetailTab);
  };

  useEffect(() => {
    let shouldIgnore = false;

    const loadRegionDetail = async () => {
      const storedSession = getStoredSession();

      try {
        const [
          detailResponse,
          trafficResponse,
          convenienceResponse,
          safetyResponse,
          noiseResponse,
          housingResponse,
          demographicsResponse,
          onboardingSetupResponse,
          boundaryResponse,
        ] = await Promise.all([
          getRegionDetail(regionId, storedSession?.sessionId),
          getRegionAnalysis({
            category: "traffic",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          getRegionAnalysis({
            category: "convenience",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          getRegionAnalysis({
            category: "safety",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          getRegionAnalysis({
            category: "noise",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          getRegionAnalysis({
            category: "housing",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          getRegionAnalysis({
            category: "demographics",
            region_code: regionId,
            session_id: storedSession?.sessionId,
          }).catch(() => null),
          storedSession
            ? (getStoredOnboardingDetail(storedSession.sessionId) ??
              getOnboardingSetup(storedSession.sessionId).catch(() => null))
            : Promise.resolve(null),
          getMapRegionBoundary({
            include_score: true,
            region_code: regionId,
          }).catch(() => null),
        ]);

        if (!shouldIgnore) {
          setRegionDetail(detailResponse);
          setRegionBoundary(boundaryResponse);
          setOnboardingSetup(onboardingSetupResponse);
          setScoreAnalyses({
            ...(trafficResponse ? { 교통: trafficResponse } : {}),
            ...(convenienceResponse ? { 생활편의: convenienceResponse } : {}),
            ...(safetyResponse ? { 안전: safetyResponse } : {}),
            ...(noiseResponse ? { 소음: noiseResponse } : {}),
          });
          setPopulationAnalysis(demographicsResponse);
          setHousingAnalysis(housingResponse);
          setLoadErrorMessage(null);
        }
      } catch (error) {
        if (!shouldIgnore) {
          setRegionDetail(null);
          setLoadErrorMessage(
            error instanceof Error
              ? error.message
              : "지역 정보를 불러오지 못했습니다.",
          );
        }
      }
    };

    void loadRegionDetail();

    return () => {
      shouldIgnore = true;
    };
  }, [regionId]);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const updateFooterHeight = () => {
      const nextFooterHeight = footer.offsetHeight;
      setFooterHeight(nextFooterHeight);
    };
    const resizeObserver = new ResizeObserver(updateFooterHeight);

    updateFooterHeight();
    resizeObserver.observe(footer);

    return () => resizeObserver.disconnect();
  }, [regionDetail]);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const updateHeight = () =>
      setHeaderHeight(header.getBoundingClientRect().height);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, [regionDetail]);

  useLayoutEffect(() => {
    if (previousActiveTabRef.current === activeTab) {
      return;
    }
    previousActiveTabRef.current = activeTab;

    const tabAnchor = tabBarRef.current;
    if (!tabAnchor) return;

    const animationFrame = scrollToAnchor(tabAnchor);

    return () => window.cancelAnimationFrame(animationFrame);
  }, [activeTab]);


  if (!regionDetail && loadErrorMessage) {
    return <PageError theme="dark" activeItem={origin} />;
  }

  if (!regionDetail) {
    return (
      <main
        data-page="region-detail"
        className="flex min-h-dvh items-center justify-center bg-gray-800 text-white"
      >
        <p className="typo-body1-r-15 text-gray-300">
          {loadErrorMessage ?? "지역 정보를 불러오고 있어요."}
        </p>
      </main>
    );
  }

  const nearbyStation = regionDetail.nearby_stations[0];
  const nearbyStationLines = getStationLines(nearbyStation?.lines ?? []);
  const selectedStationName =
    onboardingSetup?.target_station?.station_name?.trim();
  const targetStationName =
    selectedStationName && !/^상관\s*없음$/.test(selectedStationName)
      ? selectedStationName
      : "강남역";
  const commuteTargetName = targetStationName.endsWith("역")
    ? targetStationName
    : `${targetStationName}역`;
  const responseStationName = regionDetail.commute?.target_station_name?.trim();
  const isCommuteTargetMatched =
    Boolean(responseStationName) &&
    responseStationName!.replace(/역$/, "") ===
      commuteTargetName.replace(/역$/, "");
  const commuteText = formatCommuteTime(
    isCommuteTargetMatched ? (regionDetail.commute?.minutes ?? null) : null,
  );
  const estateDepositText = onboardingSetup
    ? formatHousingBudget(
        onboardingSetup.contract_type,
        onboardingSetup.housing_budget,
      )
    : "상관 없음";
  const detailTabs = createDetailTabs(
    regionDetail.housing_cost.contract_type,
    hasYouthPolicy,
  );
  const regionSearchQuery = encodeURIComponent(
    `${regionDetail.sigungu_name} ${regionDetail.region_name}`,
  );
  const naverPayMapQuery = new URLSearchParams({
    center: `${regionDetail.center_lng}-${regionDetail.center_lat}`,
    zoom: "15",
    tradeTypes:
      regionDetail.housing_cost.contract_type === "jeonse" ? "B1" : "B2",
  });
  const destination = getStationCoordinate({
    stationId:
      onboardingSetup?.target_station?.station_id ??
      regionDetail.commute?.target_station_id,
    stationName: commuteTargetName,
  });
  const directionLinks = destination
    ? createMapDirectionLinks(
        {
          name: `${regionDetail.sigungu_name} ${regionDetail.region_name}`,
          lat: regionDetail.center_lat,
          lng: regionDetail.center_lng,
        },
        destination,
      )
    : null;

  const detailTabBar = (
    <TabBar
      activeValue={activeTab}
      className="w-full"
      itemClassName="w-auto min-w-0 flex-1"
      items={detailTabs}
      onValueChange={handleTabChange}
      theme="dark"
    />
  );

  return (
    <main
      data-page="region-detail"
      className="flex min-h-dvh bg-gray-800 text-white"
      style={{
        "--detail-header-height": `${headerHeight}px`,
      } as CSSProperties}
    >
      <DocumentScrollbar theme="dark" />
      <MenuBar
        activeItem={origin}
        className="sticky top-0 hidden h-dvh self-start desktop:flex"
        theme="dark"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="contents desktop:mx-auto desktop:flex desktop:w-full desktop:max-w-[940px] desktop:flex-col desktop:px-4">
          <div className="contents desktop:flex desktop:min-w-0 desktop:flex-col">
            <div aria-hidden="true" className="h-12 shrink-0 desktop:hidden" />
            <div className="fixed inset-x-0 top-0 z-50 flex h-12 w-full items-center bg-gray-800 px-1 desktop:hidden">
              <BackButton
                className="text-white hover:text-gray-200 active:text-gray-300"
                onClick={() => router.back()}
              />
            </div>
            <header
              data-detail-header
              ref={headerRef}
              className="sticky top-12 z-30 mx-auto flex w-full max-w-[940px] items-center justify-between bg-gray-800 px-4 pt-2 desktop:top-0 desktop:shrink-0 desktop:px-0 desktop:pt-10 desktop:pb-6"
            >
              <div className="flex items-baseline gap-2">
                <h1 className="typo-display3-m-28 desktop:typo-display1-sb-36">
                  {regionDetail.region_name}
                </h1>
                <span className="typo-head3-r-18 desktop:typo-head3-m-18">
                  {regionDetail.sigungu_name}
                </span>
              </div>
              <EggScore
                className="shrink-0 desktop:hidden"
                score={Math.round(regionDetail.score)}
              />
              <EggScore
                className="hidden shrink-0 desktop:flex"
                score={Math.round(regionDetail.score)}
                variant="desktop"
              />
            </header>
            <section className="mx-auto flex w-full max-w-[940px] flex-1 flex-col px-4 pb-6 [overflow-anchor:none] desktop:contents">
              <div className="mt-5 grid gap-4 desktop:mt-0 desktop:grid-cols-[minmax(0,488px)_404px]">
                <div className="relative aspect-[328/246] overflow-hidden rounded-lg desktop:aspect-auto">
                  <StaticRegionMap
                    showRegionLabel={false}
                    className="desktop:absolute desktop:inset-0"
                    boundary={regionBoundary}
                    region={regionDetail}
                  />
                </div>
                <div className="hidden flex-col gap-5 desktop:flex">
                  <DetailCard
                    label="근처 지하철 역"
                    lines={nearbyStationLines}
                    stations={regionDetail.nearby_stations.map((station) => ({
                      stationName: station.station_name,
                      lines: getStationLines(station.lines),
                    }))}
                    showNextButton={false}
                    stationName={nearbyStation?.station_name ?? "정보 없음"}
                  />
                  <DetailCard
                    label={`${commuteTargetName}까지`}
                    lines={[]}
                    onNextClick={() => setOpenModal("map")}
                    showNextButton
                    stationName={commuteText}
                  />
                </div>
                <MobileRegionSummary
                  commuteTargetName={commuteTargetName}
                  commuteText={commuteText}
                  nearbyStations={regionDetail.nearby_stations}
                  onMapClick={() => setOpenModal("map")}
                />
              </div>

              <div className="-mx-4 mt-8 border-t-[12px] border-gray-700 px-4 pt-8 desktop:mx-0 desktop:mt-[50px] desktop:border-0 desktop:px-0 desktop:pt-0">
                <div
                  aria-hidden="true"
                  className="h-0 scroll-mt-[98px] desktop:scroll-mt-[var(--detail-header-height)]"
                  ref={tabBarRef}
                />
                <div data-detail-navigation className="sticky top-[98px] z-20 w-full bg-gray-800 desktop:hidden">
                  {detailTabBar}
                </div>
                <div
                  className={`${activeTab === "similar" ? "min-h-[var(--similar-panel-height,0px)]" : "min-h-[calc(100dvh_-_162px_-_var(--footer-height))]"} desktop:min-h-[max(0px,calc(100dvh_-_var(--detail-header-height)_-_var(--footer-height)))]`}
                  style={
                    {
                      "--footer-height": `${footerHeight}px`,
                    } as CSSProperties
                  }
                >
                  {activeTab === "rent" && (
                    <RentPanel
                      tabs={detailTabBar}
                      housingAnalysis={housingAnalysis}
                      onEstateClick={() => setOpenModal("estate")}
                      regionDetail={regionDetail}
                    />
                  )}
                  {activeTab === "score" && (
                    <ScorePanel
                      tabs={detailTabBar}
                      populationAnalysis={populationAnalysis}
                      regionDetail={regionDetail}
                      scoreAnalyses={scoreAnalyses}
                    />
                  )}
                  {activeTab === "similar" && (
                    <SimilarPanel
                      tabs={detailTabBar}
                      key={regionDetail.region_code}
                      regionDetail={regionDetail}
                      origin={origin}
                      commuteTargetName={commuteTargetName}
                      isCommuteTargetMatched={isCommuteTargetMatched}
                    />
                  )}
                  {activeTab === "policy" && (
                    <PolicyPanel
                      key={regionDetail.region_code}
                      regionName={regionDetail.region_name}
                      tabs={detailTabBar}
                    />
                  )}
                </div>
              </div>
            </section>
          </div>

          <div
            aria-hidden="true"
            className="shrink-0 [overflow-anchor:none]"
            style={{ height: footerHeight }}
          />

          <footer
            className="fixed inset-x-0 bottom-0 z-30 bg-gray-800 px-4 pb-6 pt-2 [overflow-anchor:none] desktop:left-[84px] desktop:pb-5 desktop:pt-5"
            ref={footerRef}
          >
            <div className="relative mx-auto w-full max-w-[572px]">
              {compareLimitToastKey > 0 && (
                <CompareNoticeToast
                  reason={compareNoticeReason}
                  key={compareLimitToastKey}
                  className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2"
                />
              )}
              <div className="flex w-full flex-col gap-3 desktop:hidden">
                {isCompareBarOpen && (
                  <CompareBar
                    className="max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_2px_rgb(0_0_0/10%)] desktop:!w-full"
                    items={compareItems}
                    onCompareClick={goToComparison}
                    onRemoveItem={removeCompareItem}
                  />
                )}
                <Button
                  className="w-full"
                  leftIcon={null}
                  onClick={addCurrentRegion}
                  rightIcon={null}
                  size="l"
                  variant="pri"
                >
                  비교함에 담기
                </Button>
              </div>

              <div className="hidden desktop:grid">
                <div
                  aria-hidden={!isCompareBarOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isCompareBarOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "pointer-events-none grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div
                    className={`min-h-0 overflow-hidden pb-2 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isCompareBarOpen ? "translate-y-0" : "translate-y-4"
                    }`}
                  >
                    <CompareBar
                      className="max-w-none rounded-lg px-2 py-1 shadow-[2px_4px_2px_rgb(0_0_0/10%)] desktop:!w-full"
                      items={compareItems}
                      onCompareClick={goToComparison}
                      onRemoveItem={removeCompareItem}
                    />
                  </div>
                </div>
                <div className="grid gap-2 desktop:grid-cols-[120px_1fr]">
                  <Button
                    className="w-full"
                    leftIcon={null}
                    onClick={() => router.back()}
                    rightIcon={null}
                    size="l"
                    variant="outline"
                  >
                    이전
                  </Button>
                  <Button
                    className="w-full"
                    leftIcon={null}
                    onClick={addCurrentRegion}
                    rightIcon={null}
                    size="l"
                    variant="pri"
                  >
                    비교함에 담기
                  </Button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
      <PopupModal
        departureStation={regionDetail.region_name}
        destinationStation={commuteTargetName}
        duration={commuteText}
        onClose={() => setOpenModal(null)}
        open={openModal === "map"}
        regionName={regionDetail.region_name}
        services={[
          {
            href:
              directionLinks?.naver ?? "https://map.naver.com/p/directions/",
            service: "naver",
          },
          {
            href:
              directionLinks?.kakao ??
              `https://map.kakao.com/link/from/${encodeURIComponent(`${regionDetail.sigungu_name} ${regionDetail.region_name}`)},${regionDetail.center_lat},${regionDetail.center_lng}`,
            service: "kakao",
          },
        ]}
        variant="map"
      />
      <PopupModal
        budget={estateDepositText}
        contractType={regionDetail.housing_cost.contract_type}
        onClose={() => setOpenModal(null)}
        open={openModal === "estate"}
        services={[
          {
            href: `https://fin.land.naver.com/map?${naverPayMapQuery.toString()}`,
            service: "npay",
          },
          {
            href: `https://www.zigbang.com/home/oneroom/map?search_keyword=${regionSearchQuery}`,
            service: "zigbang",
          },
        ]}
        variant="estate"
      />
    </main>
  );
}

interface MobileRegionSummaryProps {
  commuteTargetName: string;
  commuteText: string;
  nearbyStations: RegionDetailResponse["nearby_stations"];
  onMapClick: () => void;
}

function MobileRegionSummary({
  commuteTargetName,
  commuteText,
  nearbyStations,
  onMapClick,
}: MobileRegionSummaryProps) {
  return (
    <dl className="grid gap-2 desktop:hidden">
      <div className="flex items-start justify-between">
        <dt className="flex h-11 shrink-0 items-center justify-center whitespace-nowrap typo-body1-r-15">
          근처 지하철 역
        </dt>
        <dd className="flex flex-col items-end">
          {nearbyStations.length > 0 ? (
            nearbyStations.map((station) => (
              <div
                className="flex h-11 shrink-0 items-center justify-center"
                key={station.station_name}
              >
                <div className="flex h-8 items-center justify-center rounded bg-gray-700 px-2 py-1">
                  <div className="flex h-[22px] items-center gap-2">
                    {station.lines.length > 0 && (
                      <span className="flex items-center -space-x-0.5">
                        {getStationLines(station.lines).map((line) => (
                          <StationTag
                            className="[--station-tag-surface:var(--color-gray-700)]"
                            key={line}
                            line={line}
                          />
                        ))}
                      </span>
                    )}
                    <span className="whitespace-nowrap typo-body1-r-15">
                      {station.station_name}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex h-11 items-center justify-center">
              <span className="flex h-8 items-center justify-center rounded bg-gray-700 px-2 typo-body1-r-15">
                정보 없음
              </span>
            </div>
          )}
        </dd>
      </div>
      <div className="flex h-11 items-center justify-between">
        <dt className="typo-body1-r-15">{commuteTargetName}까지</dt>
        <dd>
          <button
            className="flex h-8 items-center gap-1 rounded bg-gray-700 px-2 typo-body1-r-15 hover:bg-gray-600 active:bg-gray-500"
            onClick={onMapClick}
            type="button"
          >
            {commuteText}
            <IcNext aria-hidden="true" className="size-4 stroke-white" />
          </button>
        </dd>
      </div>
    </dl>
  );
}

const HOUSING_TYPE_LABELS = {
  apartment: "아파트",
  officetel: "오피스텔",
  villa: "연립다세대",
} as const;

const HOUSING_TYPE_ALIASES: Record<string, keyof typeof HOUSING_TYPE_LABELS> = {
  apartment: "apartment",
  apartments: "apartment",
  apt: "apartment",
  officetel: "officetel",
  officetels: "officetel",
  office_tel: "officetel",
  officeTel: "officetel",
  villa: "villa",
  villas: "villa",
  다세대: "villa",
  빌라: "villa",
  아파트: "apartment",
  연립다세대: "villa",
  오피스텔: "officetel",
};

/** Keep chips pinned below the primary tabs with shared vertical padding. */
function DetailPanelNavigation({
  tabs,
  children,
}: {
  tabs: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-detail-navigation
      className="contents"
    >
      <div className="hidden bg-gray-800 desktop:sticky desktop:top-[var(--detail-header-height)] desktop:z-20 desktop:block">
        {tabs}
      </div>
      <div className="sticky top-[138px] z-10 bg-gray-800 py-4 desktop:top-[calc(var(--detail-header-height)+40px)]">
        {children}
      </div>
    </div>
  );
}

function RentPanel({
  tabs,
  housingAnalysis,
  onEstateClick,
  regionDetail,
}: {
  tabs: ReactNode;
  housingAnalysis: RegionAnalysisResponse | null;
  onEstateClick: () => void;
  regionDetail: RegionDetailResponse;
}) {
  const rentDistributions = createRentDistributions(
    regionDetail,
    housingAnalysis?.housing_cost_by_housing_type,
  );
  const [housingSelection, setHousingSelection] = useState<{
    regionCode: string;
    housingType: RentHousingType;
  } | null>(null);
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const housingTypes = orderRentHousingTypesByData(
    (housingType) => rentDistributions[housingType].neighborhoodAverage,
  );
  const selectedHousing =
    housingSelection?.regionCode === regionDetail.region_code
      ? housingSelection.housingType
      : housingTypes[0];
  const selectedRent = rentDistributions[selectedHousing];

  const handleHousingChange = (label: RentHousingType) => {
    setHousingSelection({
      regionCode: regionDetail.region_code,
      housingType: label,
    });
    scrollToAnchor(chipAnchorRef.current);
  };

  return (
    <div className="relative grid content-start gap-0 desktop:min-h-[inherit]">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[138px] desktop:scroll-mt-[var(--detail-header-height)]"
        ref={chipAnchorRef}
      />
      <DetailPanelNavigation tabs={tabs}>
        <div className="flex items-center justify-between gap-3 bg-gray-800">
          <ScrollArea
            variant="overlay"
            orientation="horizontal"
            theme="dark"
            contentClassName="flex w-max min-w-full gap-2"
          >
            {housingTypes.map((label) => (
              <TagButton
                aria-pressed={selectedHousing === label}
                key={label}
                label={label}
                onClick={() => handleHousingChange(label)}
                size="l"
                state={selectedHousing === label ? "on" : "off"}
              />
            ))}
          </ScrollArea>
          <button
            aria-label="부동산 실거래 정보 보기"
            className="flex size-11 shrink-0 items-center justify-end hover:text-gray-200 active:text-gray-300"
            onClick={onEstateClick}
            type="button"
          >
            <IcNext aria-hidden="true" className="size-5 stroke-current" />
          </button>
        </div>
      </DetailPanelNavigation>
      {Number.isFinite(selectedRent.neighborhoodAverage) ? (
        <>
          <div className="mb-4 flex items-center gap-4 typo-body1-r-15 desktop:typo-body3-r-13">
            <span className="flex items-center gap-1 whitespace-nowrap text-pri-500">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full bg-pri-500"
              />
              {regionDetail.region_name} 평균
            </span>
            <span className="flex items-center gap-1 whitespace-nowrap text-gray-100">
              <span
                aria-hidden="true"
                className="size-3 shrink-0 rounded-full bg-gray-100"
              />
              서울시 평균
            </span>
          </div>
          <RentDistributionChart
            cityAverage={selectedRent.cityAverage}
            contractType={regionDetail.housing_cost.contract_type}
            housingType={selectedHousing}
            neighborhoodAverage={selectedRent.neighborhoodAverage}
          />
        </>
      ) : (
        <HousingCostEmptyState regionName={regionDetail.region_name} />
      )}
    </div>
  );
}

/** 해커톤 시연용: 관악구 신림·봉천·남현동 청년 주거 지원정책 탭입니다. */
function PolicyPanel({
  regionName,
  tabs,
}: {
  regionName: string;
  tabs: ReactNode;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<YouthPolicyCategory>("rental");
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const policies = getYouthPolicies(regionName, selectedCategory);

  const handleCategoryChange = (category: YouthPolicyCategory) => {
    setSelectedCategory(category);
    scrollToAnchor(chipAnchorRef.current);
  };

  return (
    <div className="relative grid content-start gap-0 desktop:min-h-[inherit]">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[138px] desktop:scroll-mt-[var(--detail-header-height)]"
        ref={chipAnchorRef}
      />
      <DetailPanelNavigation tabs={tabs}>
        <ScrollArea
          variant="overlay"
          orientation="horizontal"
          theme="dark"
          className="bg-gray-800"
          contentClassName="flex w-max min-w-full gap-2"
        >
          {YOUTH_POLICY_CATEGORIES.map(({ label, value }) => (
            <TagButton
              aria-pressed={selectedCategory === value}
              key={value}
              label={`${label} ${getYouthPolicies(regionName, value).length}`}
              onClick={() => handleCategoryChange(value)}
              size="l"
              state={selectedCategory === value ? "on" : "off"}
            />
          ))}
        </ScrollArea>
      </DetailPanelNavigation>
      <div className="grid gap-4 pb-6 desktop:grid-cols-2">
        {policies.map((policy) => (
          <YouthPolicyCard key={policy.id} policy={policy} />
        ))}
      </div>
    </div>
  );
}

function ScorePanel({
  tabs,
  populationAnalysis,
  regionDetail,
  scoreAnalyses,
}: {
  tabs: ReactNode;
  populationAnalysis: RegionAnalysisResponse | null;
  regionDetail: RegionDetailResponse;
  scoreAnalyses: ScoreAnalysisMap;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<ScoreCategory>("교통");
  const [isScoreBarAnimated, setIsScoreBarAnimated] = useState(false);
  const [openMetric, setOpenMetric] = useState<string | null>(null);
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const categories: readonly ScoreCategory[] = [
    "교통",
    "생활편의",
    "안전",
    "소음",
    "인구특성",
  ];
  const selectedAnalysis =
    selectedCategory === "인구특성"
      ? null
      : (scoreAnalyses[selectedCategory] ??
        createFallbackScoreAnalysis(regionDetail, selectedCategory));
  const selectedScore = selectedAnalysis?.score !== null && selectedAnalysis
    ? Math.round(selectedAnalysis.score)
    : null;
  const comparisonItems = selectedAnalysis
    ? createScoreComparisonItems(regionDetail, selectedAnalysis)
    : [];
  const maxComparisonScore = Math.max(
    0,
    ...comparisonItems.map((item) =>
      Number.isFinite(item.score) ? item.score : 0,
    ),
  );
  const metrics = createScoreMetrics(selectedAnalysis?.metrics);
  const summary = selectedAnalysis?.summary?.description;

  useEffect(() => {
    const animationFrameId = requestAnimationFrame(() => {
      setIsScoreBarAnimated(true);
    });

    return () => cancelAnimationFrame(animationFrameId);
  }, [selectedCategory]);

  const handleCategoryChange = (category: ScoreCategory) => {
    setOpenMetric(null);
    if (category !== selectedCategory) {
      setIsScoreBarAnimated(false);
      setSelectedCategory(category);
    }
    scrollToAnchor(chipAnchorRef.current);
  };

  return (
    <div className="relative grid content-start gap-0 desktop:min-h-[inherit]">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[138px] desktop:scroll-mt-[var(--detail-header-height)]"
        ref={chipAnchorRef}
      />
      <DetailPanelNavigation tabs={tabs}>
        <ScrollArea
          variant="overlay"
          orientation="horizontal"
          theme="dark"
          className="bg-gray-800"
          contentClassName="flex w-max min-w-full gap-2"
        >
          {categories.map((label) => (
            <TagButton
              aria-pressed={selectedCategory === label}
              key={label}
              label={label}
              onClick={() => handleCategoryChange(label)}
              size="l"
              state={selectedCategory === label ? "on" : "off"}
            />
          ))}
        </ScrollArea>
      </DetailPanelNavigation>
      {selectedAnalysis ? (
        <div className="flex flex-col gap-5 desktop:gap-6">
          <h2 className="flex items-center gap-2 typo-head1-m-24">
            <span className="text-pri-700">{selectedCategory}</span>
            <span className="text-white">{selectedScore}점</span>
          </h2>

          <div className="grid items-center gap-[30px] desktop:grid-cols-[minmax(0,1fr)_320px] desktop:gap-[100px]">
            <div className="grid grid-cols-[max-content_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-xl bg-gray-700 p-5">
              {comparisonItems.map((item) => (
                <div className="contents" key={item.label}>
                  <span
                    className={`whitespace-nowrap text-center typo-body1-r-15 ${item.textClassName}`}
                  >
                    {item.label}
                    <br />
                    {Math.round(item.score)}
                  </span>
                  <span
                    className={`h-4 rounded-lg transition-[width] duration-700 ease-out motion-reduce:transition-none ${item.colorClassName} [width:var(--score-bar-width)]`}
                    style={createScoreBarStyle(
                      isScoreBarAnimated ? item.score : 0,
                      maxComparisonScore,
                    )}
                  />
                </div>
              ))}
            </div>

            <dl className="grid content-center gap-[9px]">
              {metrics.map((metric) => (
                <div
                  className="flex h-11 items-center justify-between gap-4"
                  key={metric.label}
                >
                  <dt className="flex min-w-0 items-center typo-body1-r-15 text-white">
                    <span className="truncate">{metric.label}</span>
                    {metric.description && (
                      <Tooltip
                        autoHideDuration={null}
                        className="shrink-0"
                        content={metric.description}
                        open={openMetric === metric.label}
                        onOpenChange={(isOpen) => {
                          setOpenMetric((current) =>
                            isOpen
                              ? metric.label
                              : current === metric.label
                                ? null
                                : current,
                          );
                        }}
                        triggerLabel={`${metric.label} 설명`}
                        variant="light"
                      />
                    )}
                  </dt>
                  <dd
                    className={`flex h-8 shrink-0 items-center rounded px-2 py-1 typo-body1-r-15 text-white ${metric.tone === "high" ? "bg-[#033D6A]" : "bg-red-900"}`}
                  >
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {summary && <p className="typo-body1-r-15 text-white">▶ {summary}</p>}
        </div>
      ) : (
        <PopulationPanel analysis={populationAnalysis} />
      )}
    </div>
  );
}

function PopulationPanel({
  analysis,
}: {
  analysis: RegionAnalysisResponse | null;
}) {
  const demographics = analysis?.demographics;
  if (!demographics || demographics.age_groups.length === 0) {
    return (
      <div className="grid gap-5">
        <h2 className="typo-head1-m-24 text-pri-600">인구 특성</h2>
        <p className="typo-body1-r-15 text-gray-300">정보 없음</p>
      </div>
    );
  }

  const ageGroups = createAgeGroups(demographics);
  const foreignRatio = demographics.foreign_resident_ratio;
  const hasForeignResidents = Number(foreignRatio.toFixed(1)) > 0;
  const nativeRatio = hasForeignResidents ? Math.max(0, 100 - foreignRatio) : 100;
  const metrics = createPopulationMetrics(analysis?.metrics);
  const summary = analysis?.summary?.description;

  return (
    <div className="grid gap-5">
      <h2 className="typo-head1-m-24 text-pri-600">인구 특성</h2>
      <div className="grid gap-3">
        <div
          className="grid overflow-x-auto rounded-xl bg-gray-600"
          style={{
            gridTemplateColumns: `repeat(${ageGroups.length}, minmax(0, 1fr))`,
          }}
        >
          {ageGroups.map(({ backgroundClassName, label, ratio }) => (
            <div
              className={`flex h-[60px] flex-col items-center justify-center px-1 py-0.5 text-center text-white ${backgroundClassName}`}
              key={label}
            >
              <span className="typo-caption1-m-11 whitespace-nowrap">
                {label}
              </span>
              <span className="typo-body1-m-15 whitespace-nowrap">
                {formatRatio(ratio)}
              </span>
            </div>
          ))}
        </div>
        <div
          className="grid overflow-x-auto rounded-xl bg-gray-600"
          style={{
            gridTemplateColumns: createPopulationColumns(
              hasForeignResidents ? [foreignRatio, nativeRatio] : [nativeRatio],
            ),
          }}
        >
          {hasForeignResidents && (
            <span className="flex h-[60px] flex-col items-center justify-center bg-gray-500 px-[10px] py-0.5 text-center text-white">
              <span className="typo-caption1-m-11 whitespace-nowrap">
                외국인
              </span>
              <span className="typo-body1-m-15 whitespace-nowrap">
                {formatResidentRatio(foreignRatio)}
              </span>
            </span>
          )}
          <span className="flex h-[60px] flex-col items-center justify-center bg-gray-600 px-1 py-0.5 text-center text-white">
            <span className="typo-caption1-m-11 whitespace-nowrap">내국인</span>
            <span className="typo-body1-m-15 whitespace-nowrap">
              {formatResidentRatio(nativeRatio)}
            </span>
          </span>
        </div>
      </div>
      <div className="grid gap-2">
        {metrics.map(({ label, tone, value }) => (
          <div className="flex h-11 items-center justify-between" key={label}>
            <span className="typo-body1-r-15">{label}</span>
            <span
              className={`flex h-8 shrink-0 items-center rounded px-2 py-1 typo-body1-r-15 text-white ${tone === "high" ? "bg-[#033D6A]" : "bg-red-900"}`}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
      {summary && <p className="typo-body1-r-15 text-white">▶ {summary}</p>}
    </div>
  );
}

/** Preserve each label's intrinsic width; distribute remaining space by population ratio. */
function createPopulationColumns(ratios: number[]): string {
  const weights = ratios.map((ratio) =>
    Number.isFinite(ratio) ? Math.max(0, ratio) : 0,
  );
  const total = weights.reduce((sum, ratio) => sum + ratio, 0);
  return weights
    .map(
      (ratio) =>
        `minmax(max-content, ${total > 0 ? (ratio / total) * 100 : 1}fr)`,
    )
    .join(" ");
}

/**
 * @function createAgeGroups
 *
 * @param {RegionDemographics} demographics - 인구 구성 응답입니다.
 * @returns {PopulationAgeGroupView[]} - 연령별 비율 그래프에 표시할 값입니다.
 * @example createAgeGroups(demographics)
 * @note 응답된 연령 그룹만 같은 폭으로 표시합니다.
 * @author 목소연
 */
function createAgeGroups(
  demographics: RegionDemographics,
): PopulationAgeGroupView[] {
  return demographics.age_groups.map((ageGroup, index) => ({
    backgroundClassName:
      POPULATION_AGE_BACKGROUND_CLASSES[index % POPULATION_AGE_BACKGROUND_CLASSES.length],
    label: ageGroup.label,
    ratio: ageGroup.ratio,
  }));
}

/**
 * @function createPopulationMetrics
 *
 * @param {RegionAnalysisMetric[] | undefined} metrics - 인구 특성 분석 지표 응답입니다.
 * @returns {PopulationMetricView[]} - 퍼센타일 배지와 함께 표시할 인구 지표 목록입니다.
 * @example createPopulationMetrics(metrics)
 * @note 유효한 상위·하위 비율이 50% 이하인 지표만 표시합니다.
 * @author 목소연
 */
function createPopulationMetrics(
  metrics: RegionAnalysisMetric[] | undefined,
): PopulationMetricView[] {
  if (metrics && metrics.length > 0) {
    return metrics
      .filter(hasVisiblePercentile)
      .map((metric) => ({
        label: metric.display_name,
        tone: metric.percentile_label === "bottom" ? "low" : "high",
        value: formatPercentile(
          metric.percentile_label,
          metric.display_percent,
        ),
      }));
  }

  return [];
}

/** Show only valid top/bottom percentages in the inclusive 0–50 range. */
function hasVisiblePercentile(metric: RegionAnalysisMetric): boolean {
  const percent = metric.display_percent;
  return (
    (metric.percentile_label === "top" || metric.percentile_label === "bottom") &&
    typeof percent === "number" &&
    Number.isFinite(percent) &&
    percent >= 0 &&
    percent <= 50
  );
}

/**
 * @function formatPercentile
 *
 * @param {"top" | "bottom"} direction - 퍼센타일 방향입니다.
 * @param {number} percent - 퍼센타일 값입니다.
 * @returns {string} - 화면 표시용 퍼센타일 문구입니다.
 * @example formatPercentile("top", 26)
 * @author 목소연
 */
function formatPercentile(
  direction: "top" | "bottom" | null | undefined,
  percent: number | null | undefined,
): string {
  if (!direction || typeof percent !== "number") {
    return "-";
  }

  return `${direction === "top" ? "상위" : "하위"} ${Math.round(percent)}%`;
}

/**
 * @function formatRatio
 *
 * @param {number} ratio - 비율 값입니다.
 * @returns {string} - 화면 표시용 퍼센트 문구입니다.
 * @example formatRatio(18)
 * @author 목소연
 */
function formatRatio(ratio: number): string {
  return `${Math.round(ratio)}%`;
}

function formatResidentRatio(ratio: number): string {
  return `${Number(ratio.toFixed(1))}%`;
}

function SimilarPanel({
  tabs,
  regionDetail,
  origin,
  commuteTargetName,
  isCommuteTargetMatched,
}: {
  tabs: ReactNode;
  regionDetail: RegionDetailResponse;
  origin: RegionDetailOrigin;
  commuteTargetName: string;
  isCommuteTargetMatched: boolean;
}) {
  const router = useRouter();
  const [selectedCriterion, setSelectedCriterion] = useState("노른 점수");
  const [activeRegionIndex, setActiveRegionIndex] = useState(0);
  const [fetchedHousingCosts, setFetchedHousingCosts] = useState<
    Record<string, HousingCost | null>
  >({});
  const carouselRef = useRef<HTMLDivElement>(null);
  const chipAnchorRef = useRef<HTMLDivElement>(null);
  const hasHousingCostCriterion =
    Number.isFinite(regionDetail.housing_cost.value) &&
    regionDetail.similar_regions.housing_cost.length > 0;
  const criteria = hasHousingCostCriterion
    ? (["노른 점수", "주거비", "교통"] as const)
    : (["노른 점수", "교통"] as const);
  const activeCriterion =
    !hasHousingCostCriterion && selectedCriterion === "주거비"
      ? "노른 점수"
      : selectedCriterion;
  const similarRegions = getSimilarRegionsByCriterion(
    regionDetail,
    activeCriterion,
  );
  const knownHousingCosts = useMemo(() => {
    const costs = new Map<string, HousingCost>();

    for (const regions of Object.values(regionDetail.similar_regions)) {
      for (const region of regions) {
        if (region.housing_cost.value !== null) {
          costs.set(region.region_code, region.housing_cost);
        }
      }
    }

    return costs;
  }, [regionDetail]);

  useEffect(() => {
    const missingRegions = similarRegions.filter(
      (region) =>
        region.housing_cost.value === null &&
        !knownHousingCosts.has(region.region_code) &&
        fetchedHousingCosts[region.region_code] === undefined,
    );
    if (missingRegions.length === 0) return;

    let active = true;
    const sessionId = getStoredSession()?.sessionId;

    void Promise.all(
      missingRegions.map(async (region) => {
        try {
          const detail = await getRegionDetail(
            region.region_code,
            sessionId,
            regionDetail.housing_cost.contract_type,
          );
          return [region.region_code, detail.housing_cost] as const;
        } catch {
          return [region.region_code, null] as const;
        }
      }),
    ).then((costs) => {
      if (active) {
        setFetchedHousingCosts((current) => ({
          ...current,
          ...Object.fromEntries(costs),
        }));
      }
    });

    return () => {
      active = false;
    };
  }, [fetchedHousingCosts, knownHousingCosts, regionDetail, similarRegions]);

  const getCardHousingCost = (region: RegionSimilarItem) => {
    const housingCost =
      region.housing_cost.value !== null
        ? region.housing_cost
        : (knownHousingCosts.get(region.region_code) ??
          fetchedHousingCosts[region.region_code] ??
          region.housing_cost);

    return {
      label: getHousingCostLabel(housingCost.contract_type),
      value:
        housingCost.value === null &&
        fetchedHousingCosts[region.region_code] === undefined &&
        !knownHousingCosts.has(region.region_code)
          ? "불러오는 중"
          : formatHousingCost(housingCost, "데이터 없음"),
    };
  };

  useLayoutEffect(() => {
    const carousel = carouselRef.current;
    const panel = carousel?.parentElement;
    const contentFrame = panel?.parentElement;
    const tabBar = contentFrame?.previousElementSibling;
    const footer = carousel?.closest("main")?.querySelector("footer");
    const section = carousel?.closest("section");
    const pagination = panel?.lastElementChild;
    if (!carousel || !panel || !contentFrame || !tabBar || !footer || !section || !pagination) return;

    let frame = 0;
    const updateMapHeight = () => {
      if (!carousel.clientWidth) return;
      const cards = Array.from(carousel.querySelectorAll("article"));
      // Subtract the current map height so measuring again cannot cause a resize loop.
      const fixedCardHeight = Math.max(0, ...cards.map((card) => {
        const map = card.querySelector<HTMLElement>("[data-region-card-map]");
        // Include the map gap in the measurement even while hidden, so the
        // 80px threshold stays stable across ResizeObserver updates.
        const hiddenMapGap = map?.style.display === "none" && map.parentElement
          ? parseFloat(getComputedStyle(map.parentElement).rowGap) || 0
          : 0;
        return card.getBoundingClientRect().height - (map?.getBoundingClientRect().height ?? 0) + hiddenMapGap;
      }));
      const stickyTop = parseFloat(getComputedStyle(tabBar).top) || 0;
      const panelTop = stickyTop + tabBar.getBoundingClientRect().height;
      const viewport = window.visualViewport;
      const viewportBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      const bottom = Math.min(viewportBottom, footer.getBoundingClientRect().top);
      const bottomPadding = parseFloat(getComputedStyle(section).paddingBottom) || 0;
      const panelHeight = Math.max(0, bottom - panelTop - bottomPadding);
      const cardOffset = carousel.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      const paginationSpace = (parseFloat(getComputedStyle(panel).rowGap) || 0) + pagination.getBoundingClientRect().height;
      const availableMapHeight = panelHeight - cardOffset - paginationSpace - fixedCardHeight;
      const maps = Array.from(carousel.querySelectorAll<HTMLElement>("[data-region-card-map]"));
      const mapWidth = maps[0]?.parentElement?.getBoundingClientRect().width ?? 0;
      const mapHeight = Math.max(0, Math.floor(Math.min(mapWidth * 200 / 304, availableMapHeight)));
      carousel.style.setProperty("--similar-map-height", `${mapHeight}px`);
      maps.forEach((map) => {
        map.style.display = mapHeight < 80 ? "none" : "";
      });
      contentFrame.style.setProperty("--similar-panel-height", `${panelHeight}px`);
    };
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateMapHeight);
    };
    const observer = new ResizeObserver(scheduleUpdate);
    [carousel, panel, tabBar, footer, section, pagination, ...carousel.querySelectorAll("article")].forEach((element) => observer.observe(element));
    window.addEventListener("resize", scheduleUpdate);
    window.visualViewport?.addEventListener("resize", scheduleUpdate);
    updateMapHeight();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      contentFrame.style.removeProperty("--similar-panel-height");
      carousel.style.removeProperty("--similar-map-height");
      carousel.querySelectorAll<HTMLElement>("[data-region-card-map]").forEach((map) => {
        map.style.removeProperty("display");
      });
      window.removeEventListener("resize", scheduleUpdate);
      window.visualViewport?.removeEventListener("resize", scheduleUpdate);
    };
  }, [activeCriterion, regionDetail]);

  const handleCriterionChange = (criterion: string) => {
    setSelectedCriterion(criterion);
    setActiveRegionIndex(0);
    carouselRef.current?.scrollTo({ left: 0, behavior: "instant" });
    scrollToAnchor(chipAnchorRef.current);
  };

  const handleCarouselScroll = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const slides = Array.from(carousel.children) as HTMLElement[];
    const nearestIndex = slides.reduce(
      (closestIndex, slide, index) =>
        Math.abs(
          slide.offsetLeft - slides[0].offsetLeft - carousel.scrollLeft,
        ) <
        Math.abs(
          slides[closestIndex].offsetLeft -
            slides[0].offsetLeft -
            carousel.scrollLeft,
        )
          ? index
          : closestIndex,
      0,
    );

    setActiveRegionIndex(nearestIndex);
  };

  const moveToRegion = (index: number) => {
    const slide = carouselRef.current?.children[index] as
      HTMLElement | undefined;
    const carousel = carouselRef.current;
    const firstSlide = carousel?.firstElementChild as HTMLElement | null;
    if (!carousel || !slide || !firstSlide) return;
    carousel.scrollTo({
      left: slide.offsetLeft - firstSlide.offsetLeft,
      behavior: "smooth",
    });
  };

  const moveToRegionMap = (regionCode: string) => {
    router.push(createFocusedRegionRoute(regionCode));
  };

  const moveToRegionDetail = (regionCode: string) => {
    router.push(createRegionDetailRoute(regionCode, origin));
  };

  return (
    <div className="relative flex flex-col gap-0 desktop:min-h-[inherit]">
      <div
        aria-hidden="true"
        className="absolute top-0 h-0 scroll-mt-[138px] desktop:scroll-mt-[var(--detail-header-height)]"
        ref={chipAnchorRef}
      />
      <DetailPanelNavigation tabs={tabs}>
        <ScrollArea
          variant="overlay"
          orientation="horizontal"
          theme="dark"
          className="bg-gray-800"
          contentClassName="flex w-max min-w-full gap-2"
        >
          {criteria.map((label) => (
            <TagButton
              aria-pressed={activeCriterion === label}
              key={label}
              label={label}
              onClick={() => handleCriterionChange(label)}
              size="l"
              state={activeCriterion === label ? "on" : "off"}
            />
          ))}
        </ScrollArea>
      </DetailPanelNavigation>

      <div
        aria-label="유사 지역 카드"
        className="scrollbar-hidden flex w-full snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden desktop:hidden"
        onScroll={handleCarouselScroll}
        ref={carouselRef}
      >
        {similarRegions.map((region, index) => {
          const housingCost = getCardHousingCost(region);
          const cardProps = {
            housingCost: housingCost.value,
            housingCostLabel: housingCost.label,
            categoryScores: region.scores,
            destinationLabel: `${commuteTargetName}까지`,
            districtName: region.sigungu_name,
            eggScore: Math.round(region.score),
            layout: "mobile" as const,
            mapRegionCode: region.region_code,
            mapRegionName: region.region_name,
            showMapLabel: false,
            rank: index + 1,
            regionName: region.region_name,
            travelTime: formatCommuteTime(
              isCommuteTargetMatched ? region.commute_minutes : null,
            ),
            variant: "map" as const,
          };
          return (
            <div
              className="relative w-full shrink-0 snap-center"
              key={region.region_code}
            >
              <RegionCard
                {...cardProps}
                className="w-full max-w-none"
                fitMapHeight
                onDetailClick={() => moveToRegionDetail(region.region_code)}
                onMapClick={() => moveToRegionMap(region.region_code)}
              />

            </div>
          );
        })}
      </div>

      <div className="hidden gap-10 desktop:grid">
        {similarRegions.map((region, index) => {
          const housingCost = getCardHousingCost(region);

          return (
            <RegionCard
              housingCost={housingCost.value}
              housingCostLabel={housingCost.label}
              categoryScores={region.scores}
              destinationLabel={`${commuteTargetName}까지`}
              districtName={region.sigungu_name}
              eggScore={Math.round(region.score)}
              key={region.region_code}
              layout="desktop"
              mapRegionCode={region.region_code}
              mapRegionName={region.region_name}
              showMapLabel={false}
              onDetailClick={() => moveToRegionDetail(region.region_code)}
              onMapClick={() => moveToRegionMap(region.region_code)}
              rank={index + 1}
              regionName={region.region_name}
              travelTime={formatCommuteTime(
                isCommuteTargetMatched ? region.commute_minutes : null,
              )}
              variant="map"
            />
          );
        })}
      </div>
      <div
        aria-label={`유사 지역 ${activeRegionIndex + 1} / ${similarRegions.length}`}
        className="flex justify-center gap-1 pt-4 desktop:hidden"
      >
        {similarRegions.map((region, index) => (
          <button
            aria-label={`${index + 1}번째 유사 지역 보기`}
            aria-current={activeRegionIndex === index ? "true" : undefined}
            className={`relative size-2 rounded-full cursor-pointer before:absolute before:-inset-y-2 before:-inset-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri-500 ${activeRegionIndex === index ? "bg-pri-700" : "bg-gray-200"}`}
            key={region.region_code}
            onClick={() => moveToRegion(index)}
            type="button"
          />
        ))}
      </div>
    </div>
  );
}

interface RentDistributionValue {
  cityAverage: number | null;
  neighborhoodAverage: number | null;
}

/**
 * @function createRentDistributions
 *
 * @param {RegionDetailResponse} regionDetail - 지역 상세 조회 응답입니다.
 * @returns {Record<string, RentDistributionValue>} - 주거 유형 라벨별 월세 그래프 값입니다.
 * @example createRentDistributions(regionDetail)
 * @note 분석 응답의 명시적 null은 유지하며 데이터가 없는 유형은 빈 상태로 표시합니다.
 * @author 목소연
 */
function createRentDistributions(
  regionDetail: RegionDetailResponse,
  housingRentItems?: HousingCostByHousingType[] | null,
): Record<string, RentDistributionValue> {
  const detailRentItems = Array.isArray(
    regionDetail.housing_cost_by_housing_type,
  )
    ? regionDetail.housing_cost_by_housing_type
    : [];
  const analysisRentItems = Array.isArray(housingRentItems)
    ? housingRentItems
    : [];
  const sourceItems = [...detailRentItems, ...analysisRentItems];

  const rentDistributions = sourceItems.reduce<
    Record<string, RentDistributionValue>
  >((accumulator, item) => {
    const label = getHousingTypeLabel(item);
    const cityAverage = getNullableFiniteNumber(item.seoul_average_value);
    const neighborhoodAverage = getNullableFiniteNumber(item.average_value);

    accumulator[label] = {
      cityAverage,
      neighborhoodAverage,
    };

    return accumulator;
  }, {});

  for (const label of Object.values(HOUSING_TYPE_LABELS)) {
    rentDistributions[label] ??= {
      cityAverage: null,
      neighborhoodAverage: null,
    };
  }

  return rentDistributions;
}

/**
 * @function getHousingTypeLabel
 *
 * @param {RegionRentByHousingType} item - 주거 유형별 월세 응답 항목입니다.
 * @returns {string} - 화면에 표시할 주거 유형 라벨입니다.
 * @example getHousingTypeLabel({ housing_type: "villa", average_value: 3.1, seoul_average_value: 3.4 })
 * @note 명세서의 영문 housing_type을 디자인 시스템 한글 라벨로 변환합니다.
 * @author 목소연
 */
function getHousingTypeLabel(item: HousingCostByHousingType): string {
  const normalizedHousingType = normalizeHousingType(item.housing_type);

  return normalizedHousingType
    ? HOUSING_TYPE_LABELS[normalizedHousingType]
    : item.housing_type;
}

/**
 * @function normalizeHousingType
 *
 * @param {string} housingType - API에서 받은 주거 유형 값입니다.
 * @returns {keyof typeof HOUSING_TYPE_LABELS | null} - 화면 라벨 매핑에 사용할 표준 주거 유형입니다.
 * @example normalizeHousingType("office_tel")
 * @note 백엔드 주거 유형 alias가 달라도 같은 칩과 그래프 값으로 표시되도록 정규화합니다.
 * @author 목소연
 */
function normalizeHousingType(
  housingType: string,
): keyof typeof HOUSING_TYPE_LABELS | null {
  const compactHousingType = housingType.replaceAll(/\s|-/g, "");
  const lowerHousingType = housingType.toLowerCase();
  const lowerCompactHousingType = compactHousingType.toLowerCase();

  return (
    HOUSING_TYPE_ALIASES[housingType] ??
    HOUSING_TYPE_ALIASES[compactHousingType] ??
    HOUSING_TYPE_ALIASES[lowerHousingType] ??
    HOUSING_TYPE_ALIASES[lowerCompactHousingType] ??
    null
  );
}

/**
 * @function getNullableFiniteNumber
 *
 * @param {number | null | undefined} value - API에서 받은 숫자 값입니다.
 * @returns {number | null} - 유효한 숫자 또는 null입니다.
 * @example getNullableFiniteNumber(null)
 * @note 월세 데이터가 없을 때 0으로 대체하지 않기 위해 사용합니다.
 * @author 목소연
 */
function getNullableFiniteNumber(
  value: number | null | undefined,
): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}


/**
 * @function createScoreComparisonItems
 *
 * @param {RegionDetailResponse} regionDetail - 지역 상세 조회 응답입니다.
 * @param {RegionAnalysisResponse} analysis - 선택 카테고리의 분석 응답입니다.
 * @returns {ScoreComparisonView[]} - 막대 그래프에 표시할 지역/시군구/시도 비교값입니다.
 * @example createScoreComparisonItems(regionDetail, analysis)
 * @note 백엔드 comparison 응답이 없는 경우 현재 지역 점수 중심으로 fallback을 구성합니다.
 * @author 목소연
 */
function createScoreComparisonItems(
  regionDetail: RegionDetailResponse,
  analysis: RegionAnalysisResponse,
): ScoreComparisonView[] {
  const comparison = analysis.comparison;

  if (analysis.score === null) {
    return [];
  }

  return [
    {
      colorClassName: "bg-pri-500",
      label: regionDetail.region_name,
      score: comparison?.region_average ?? analysis.score,
      textClassName: "text-pri-200",
    },
    {
      colorClassName: "bg-gray-100",
      label: regionDetail.sigungu_name,
      score: comparison?.sigungu_average ?? analysis.score,
      textClassName: "text-white",
    },
    {
      colorClassName: "bg-gray-100",
      label:
        regionDetail.sido_name === "서울특별시"
          ? "서울시"
          : regionDetail.sido_name,
      score: comparison?.sido_average ?? analysis.score,
      textClassName: "text-white",
    },
  ];
}

/**
 * @function createScoreMetrics
 *
 * @param {RegionAnalysisMetric[] | undefined} metrics - 선택 카테고리의 분석 지표 응답입니다.
 * @returns {ScoreMetricView[]} - 화면에 표시할 지표 목록입니다.
 * @example createScoreMetrics(analysis.metrics)
 * @author 목소연
 */
function createScoreMetrics(
  metrics: RegionAnalysisMetric[] | undefined,
): ScoreMetricView[] {
  return (metrics ?? []).filter(hasVisiblePercentile).map((metric) => {
    const name = metric.display_name
      .replace(/[\s·ㆍ]/g, "")
      .replace("출퇴근시간대버스이용밀도", "출퇴근시간대버스이용혼잡도")
      .replace("지하철접근성", "지하철역접근성");
    const isFavorable = LOWER_IS_BETTER_METRICS.has(name)
      ? metric.percentile_label === "bottom"
      : metric.percentile_label === "top";

    return {
      description: SCORE_METRIC_DESCRIPTIONS[name],
      label: name === "출퇴근시간대버스이용혼잡도"
        ? "출퇴근 시간대 버스 이용 혼잡도"
        : metric.display_name,
      tone: isFavorable ? "high" : "low",
      value: formatPercentile(
        metric.percentile_label ?? undefined,
        metric.display_percent ?? undefined,
      ),
    };
  });
}

/**
 * @function createScoreBarStyle
 *
 * @param {number} score - 점수 막대에 반영할 점수입니다.
 * @param {number} maxScore - 세 비교 항목의 최댓값입니다.
 * @returns {CSSProperties} - CSS 변수로 전달하는 막대 너비입니다.
 * @example createScoreBarStyle(41, 82)
 * @note 최댓값을 100%로 표시하며, 모두 0점이면 막대 너비도 0입니다.
 * @author 목소연
 */
function createScoreBarStyle(
  score: number,
  maxScore: number,
): CSSProperties & Record<"--score-bar-width", string> {
  const width =
    Number.isFinite(score) && Number.isFinite(maxScore) && maxScore > 0
      ? Math.min(100, Math.max(0, (score / maxScore) * 100))
      : 0;
  return {
    "--score-bar-width": `${width}%`,
  };
}

/**
 * @function createFallbackScoreAnalysis
 *
 * @param {RegionDetailResponse} regionDetail - 지역 상세 조회 응답입니다.
 * @param {ScoreAnalysisCategory} category - 선택한 세부 점수 카테고리입니다.
 * @returns {RegionAnalysisResponse} - 분석 응답 대체 데이터입니다.
 * @example createFallbackScoreAnalysis(regionDetail, "교통")
 * @note 분석 API 응답이 도착하기 전에도 상세 조회 scores 기반으로 UI를 유지합니다.
 * @author 목소연
 */
function createFallbackScoreAnalysis(
  regionDetail: RegionDetailResponse,
  category: ScoreAnalysisCategory,
): RegionAnalysisResponse {
  const scoreMap: Record<ScoreAnalysisCategory, number> = {
    교통: regionDetail.scores.traffic,
    생활편의: regionDetail.scores.convenience,
    안전: regionDetail.scores.safety,
    소음: regionDetail.scores.noise,
  };
  const score = scoreMap[category];

  return {
    category: SCORE_CATEGORY_API_MAP[category],
    data_version: regionDetail.data_version,
    region_code: regionDetail.region_code,
    region_name: regionDetail.region_name,
    score,
    sido_code: regionDetail.sido_code,
    sido_name: regionDetail.sido_name,
    sigungu_code: regionDetail.sigungu_code,
    sigungu_name: regionDetail.sigungu_name,
    comparison: {
      region_average: score,
      sigungu_average: score,
      sido_average: score,
    },
    metrics: [],
    summary: {
      description: regionDetail.summary.summary_text,
      mentioned_metrics: [],
    },
  };
}

/**
 * @function formatCommuteTime
 *
 * @param {number | null} minutes - 이동 시간 분 단위 값입니다.
 * @returns {string} - 화면에 표시할 이동 시간 문구입니다.
 * @example formatCommuteTime(100)
 * @note 해당 목적지의 이동 시간이 없으면 정보 없음으로 표시합니다.
 * @author 목소연
 */
function formatCommuteTime(minutes: number | null): string {
  if (minutes === null || !Number.isFinite(minutes) || minutes < 0) {
    return "정보 없음";
  }

  if (minutes < 60) {
    return `${minutes}분`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) {
    return `${hours}시간`;
  }

  return `${hours}시간 ${remainingMinutes}분`;
}

/**
 * @function getSimilarRegionsByCriterion
 *
 * @param {RegionDetailResponse} regionDetail - 지역 상세 조회 응답입니다.
 * @param {string} criterion - 선택한 유사 지역 기준입니다.
 * @returns {RegionSimilarItem[]} - 표시할 유사 지역 목록입니다.
 * @example getSimilarRegionsByCriterion(regionDetail, "주거비")
 * @author 목소연
 */
function getSimilarRegionsByCriterion(
  regionDetail: RegionDetailResponse,
  criterion: string,
): RegionSimilarItem[] {
  if (criterion === "주거비") {
    return regionDetail.similar_regions.housing_cost;
  }

  if (criterion === "교통") {
    return regionDetail.similar_regions.traffic;
  }

  return regionDetail.similar_regions.score;
}
