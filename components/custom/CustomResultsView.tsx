"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Button from "@/components/common/Button";
import MenuBar from "@/components/common/MenuBar";
import RegionCard from "@/components/common/RegionCard";
import { getRecommendation } from "@/src/apis/recommendation";
import TurtleImage from "@/src/assets/character/img_char_seaturtle.png";
import IcBack from "@/src/assets/icon/ic_back.svg";
import IcDownload from "@/src/assets/icon/ic_download.svg";
import IcShare from "@/src/assets/icon/ic_share.svg";
import { COLORS } from "@/src/lib/colors";
import { downloadElementAsImage } from "@/src/lib/downloadElementAsImage";
import { getOnboardingSetup } from "@/src/lib/onboarding";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type { OnboardingDetailResponse } from "@/src/types/onboarding";
import type {
  RecommendationRegion,
  RecommendationPageStatus,
  RecommendationSummary,
} from "@/src/types/recommendation";

/**
 * @component CustomResultsView
 *
 * @returns {JSX.Element} - 사용자 취향 기반 추천 동네 결과 화면입니다.
 * @author 송은지
 */
export default function CustomResultsView() {
  const router = useRouter();
  const desktopCaptureRef = useRef<HTMLDivElement | null>(null);
  const mobileCaptureRef = useRef<HTMLDivElement | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [onboardingSetup, setOnboardingSetup] =
    useState<OnboardingDetailResponse | null>(null);
  const [status, setStatus] = useState<RecommendationPageStatus>({
    state: "loading",
    data: null,
    error: null,
  });

  useEffect(() => {
    let active = true;

    getRecommendation("default_recommendation")
      .then((data) => {
        if (!active) return;
        setStatus({
          state: data.regions.length === 0 ? "empty" : "success",
          data,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStatus({
          state: "error",
          data: null,
          error: error instanceof Error ? error : new Error("Unknown error"),
        });
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;
    const storedSession = getStoredSession();

    if (!storedSession) {
      return;
    }

    getOnboardingSetup(storedSession.sessionId)
      .then((setup) => {
        if (active) {
          setOnboardingSetup(setup);
        }
      })
      .catch(() => {
        if (active) {
          setOnboardingSetup(null);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const goHome = () => router.push(ROUTES.home);
  const goDetail = (regionId: string) =>
    router.push(`/regions/${encodeURIComponent(regionId)}`, { scroll: true });
  const goMap = (regionId: string) =>
    router.push(`${ROUTES.home}?region=${encodeURIComponent(regionId)}&focus=region`);
  const handleDownloadImage = async () => {
    const captureElement =
      window.innerWidth >= 1024
        ? desktopCaptureRef.current
        : mobileCaptureRef.current;

    if (!captureElement) {
      return;
    }

    try {
      await downloadElementAsImage({
        backgroundColor: COLORS.gray[800],
        element: captureElement,
        fileName: `noroon-custom-results-${createDownloadDateStamp()}.png`,
      });
    } catch (error) {
      console.error("결과 화면 이미지 저장에 실패했습니다.", error);
    }
  };
  const handleShare = async () => {
    const shareData = {
      title: "나만의 노른자 동네",
      text: "내 생활 조건에 맞는 추천 동네 결과를 확인해보세요.",
      url: window.location.href,
    };

    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(shareData.url);
  };

  if (status.state === "loading") {
    return <ResultStateView state="loading" />;
  }

  if (status.state === "error") {
    return (
      <ResultStateView
        onRetry={() => {
          setStatus({ state: "loading", data: null, error: null });
          setReloadKey((key) => key + 1);
        }}
        state="error"
      />
    );
  }

  if (status.state === "empty") {
    return <ResultStateView onHome={goHome} state="empty" />;
  }

  const { regions, summary } = status.data;
  const targetStationLabel = createTargetStationLabel(onboardingSetup);

  return (
    <main className="h-dvh overflow-hidden bg-gray-800 text-white desktop:min-w-[1024px]">
      <div className="flex h-full flex-col overflow-hidden desktop:hidden">
        <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center bg-gray-800 px-1">
          <button
            aria-label="뒤로가기"
            className="flex h-11 w-9 items-center justify-center"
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
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <div className="flex flex-col gap-[52px] pb-7" ref={mobileCaptureRef}>
            <ResultHero mobile summary={summary} />
            <section className="flex flex-col gap-7">
              <ResultDivider title={summary.title} />
              <div className="flex flex-col gap-6">
                {regions.map((region) => (
                  <RegionCard
                    averageRent={region.averageRent}
                    categoryScores={region.categoryScores}
                    className="!max-w-none"
                    destinationLabel={
                      targetStationLabel ?? region.destinationLabel
                    }
                    districtName={region.districtName}
                    key={region.id}
                    onDetailClick={() => goDetail(getRecommendationRegionCode(region))}
                    onMapClick={() => goMap(getRecommendationRegionCode(region))}
                    rank={region.rank}
                    regionName={region.regionName}
                    theme="dark"
                    travelTime={region.travelTime}
                    variant="similar"
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
        <div className="sticky bottom-0 z-30 shrink-0 bg-gray-800 px-4 pt-2 pb-6">
          <ResultActions
            onDownload={handleDownloadImage}
            onHome={goHome}
            onShare={handleShare}
          />
        </div>
      </div>

      <div className="hidden h-full overflow-hidden desktop:flex">
        <MenuBar
          activeItem="recommend"
          className="h-full min-h-0"
          theme="dark"
        />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-[100px] pb-10">
            <div
              className="flex w-full flex-col items-center gap-[100px]"
              ref={desktopCaptureRef}
            >
              <ResultHero summary={summary} />
              <section className="flex w-full flex-col items-center gap-10">
                <ResultDivider title={summary.title} />
                <div className="flex w-full flex-col gap-6 desktop:gap-10">
                  {regions.map((region) => (
                    <RegionCard
                      averageRent={region.averageRent}
                      categoryScores={region.categoryScores}
                      className="mx-auto"
                      destinationLabel={
                        targetStationLabel ?? region.destinationLabel
                      }
                      districtName={region.districtName}
                      eggScore={region.eggScore}
                      key={region.id}
                      layout="desktop"
                      mapRegionCode={getRecommendationRegionCode(region)}
                      mapRegionName={region.regionName}
                      onDetailClick={() =>
                        goDetail(getRecommendationRegionCode(region))
                      }
                      onMapClick={() => goMap(getRecommendationRegionCode(region))}
                      rank={region.rank}
                      regionName={region.regionName}
                      travelTime={region.travelTime}
                      variant="map"
                    />
                  ))}
                </div>
              </section>
            </div>
          </div>
          <div className="sticky bottom-0 z-30 shrink-0 bg-gray-800 px-4 py-5">
            <ResultActions
              desktop
              onDownload={handleDownloadImage}
              onHome={goHome}
              onShare={handleShare}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

/**
 * @function createDownloadDateStamp
 *
 * @returns {string} - 다운로드 파일명에 사용할 날짜/시간 문자열입니다.
 * @example createDownloadDateStamp()
 * @author 목소연
 */
function createDownloadDateStamp(): string {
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
 * @function getRecommendationRegionCode
 *
 * @param {RecommendationRegion} region - 추천 결과 지역 정보입니다.
 * @returns {string} - 지도/상세 라우팅에 사용할 법정동 코드입니다.
 * @example getRecommendationRegionCode(region)
 * @note 실제 API 연동 전까지 id fallback을 유지합니다.
 * @author 목소연
 */
function getRecommendationRegionCode(region: RecommendationRegion): string {
  return region.regionCode || region.id;
}

/**
 * @function createTargetStationLabel
 *
 * @param {OnboardingDetailResponse | null} setup - 사용자의 초기 설정 정보입니다.
 * @returns {string | null} - 추천 카드에 표시할 기준 역 라벨입니다.
 * @example createTargetStationLabel(setup)
 * @note 기준 역을 선택하지 않은 경우 추천 응답의 기본 라벨을 유지합니다.
 * @author 목소연
 */
function createTargetStationLabel(
  setup: OnboardingDetailResponse | null,
): string | null {
  const stationName = setup?.target_station?.station_name;

  if (!stationName) {
    return null;
  }

  return `${stationName}까지`;
}

interface ResultStateViewProps {
  onHome?: () => void;
  onRetry?: () => void;
  state: "loading" | "error" | "empty";
}

function ResultStateView({ onHome, onRetry, state }: ResultStateViewProps) {
  const message =
    state === "loading"
      ? "딱 맞는 노른자 동네를 찾는 중이에요."
      : state === "error"
        ? "추천 결과를 불러올 수 없어요."
        : "조건에 맞는 추천 동네가 없어요.";

  return (
    <main className="flex min-h-dvh bg-gray-800 text-white desktop:min-w-[1024px]">
      <MenuBar
        activeItem="recommend"
        className="hidden h-dvh desktop:flex"
        theme="dark"
      />
      <section
        aria-live="polite"
        className="flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center"
        role="status"
      >
        {state === "loading" && (
          <Image
            alt=""
            aria-hidden="true"
            className="size-12 [animation:custom-loading-spin_1.25s_ease-in-out_infinite]"
            height={48}
            src="/images/custom-loading-spinner.svg"
            width={48}
          />
        )}
        <p className="text-gray-300 typo-body1-m-15">{message}</p>
        {state === "error" && onRetry && (
          <Button onClick={onRetry} size="l" variant="pri">
            다시 시도
          </Button>
        )}
        {state === "empty" && onHome && (
          <Button onClick={onHome} size="l" variant="pri">
            동네 둘러보기
          </Button>
        )}
      </section>
    </main>
  );
}

interface ResultHeroProps {
  mobile?: boolean;
  summary: RecommendationSummary;
}

function ResultHero({ mobile = false, summary }: ResultHeroProps) {
  return (
    <section className="flex flex-col items-center gap-6 text-center">
      <div>
        <p
          className={`${mobile ? "typo-body1-m-15" : "typo-head3-m-18"} text-pri-200`}
        >
          {summary.persona.tagline}
        </p>
        <h1
          className={`${mobile ? "typo-display2-sb-32" : "typo-display1-sb-36"} text-pri-700`}
        >
          {summary.persona.name}
        </h1>
      </div>
      <Image
        alt={summary.persona.imageAlt}
        className="size-[168px] object-contain"
        height={168}
        priority
        src={TurtleImage}
        unoptimized
        width={168}
      />
      <p
        className={`${mobile ? "max-w-[304px] typo-body3-m-13 text-white" : "typo-body1-m-15 text-gray-300"} text-center`}
      >
        {mobile
          ? (
              summary.persona.mobileDescriptionLines ?? [
                summary.persona.description,
              ]
            ).map((line, index) => (
              <span className="block" key={`${index}-${line}`}>
                {line}
              </span>
            ))
          : (
              summary.persona.descriptionSentences ?? [
                summary.persona.description,
              ]
            ).map((sentence, index) => (
              <span className="block" key={`${index}-${sentence}`}>
                {sentence}
              </span>
            ))}
      </p>
    </section>
  );
}

function ResultDivider({ title }: { title: string }) {
  return (
    <div className="flex w-full items-center gap-3 px-0 desktop:max-w-[992px] desktop:px-3">
      <span className="h-px min-w-0 flex-1 bg-gray-500" />
      <h2 className="typo-body1-m-15 whitespace-nowrap text-pri-700">
        {title}
      </h2>
      <span className="h-px min-w-0 flex-1 bg-gray-500" />
    </div>
  );
}

interface ResultActionsProps {
  desktop?: boolean;
  onDownload: () => void;
  onHome: () => void;
  onShare: () => void;
}

function ResultActions({
  desktop = false,
  onDownload,
  onHome,
  onShare,
}: ResultActionsProps) {
  return (
    <div
      className={`mx-auto flex w-full gap-2 ${desktop ? "max-w-[572px]" : ""}`}
    >
      <Button
        aria-label="결과 저장"
        leftIcon={
          <IcDownload
            aria-hidden="true"
            className="size-5 stroke-current"
            strokeWidth={1.2}
          />
        }
        onClick={onDownload}
        size="l"
        state="icon"
        variant="outline"
      />
      <Button
        aria-label="결과 공유"
        leftIcon={
          <IcShare
            aria-hidden="true"
            className="size-5 stroke-current"
            strokeWidth={1.5}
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
    </div>
  );
}
