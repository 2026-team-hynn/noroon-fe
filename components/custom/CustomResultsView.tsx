"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";
import type { StaticImageData } from "next/image";
import { useRouter } from "next/navigation";

import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import DownloadIcon from "@/components/common/DownloadIcon";
import ImageSaveDialog from "@/components/common/ImageSaveDialog";
import ListScrollArea from "@/components/common/ListScrollArea";
import MenuBar from "@/components/common/MenuBar";
import PageError from "@/components/common/PageError";
import RegionCard from "@/components/common/RegionCard";
import SharedResultErrorView from "@/components/common/SharedResultErrorView";
import CustomLoadingView from "@/components/custom/CustomLoadingView";
import ShareIcon from "@/components/common/ShareIcon";
import {
  createRecommendation,
  getRecommendation,
} from "@/src/apis/recommendation";
import CatImage from "@/src/assets/character/img_char_cat.png";
import ChickenImage from "@/src/assets/character/img_char_chicken.png";
import DeerImage from "@/src/assets/character/img_char_deer.png";
import DogImage from "@/src/assets/character/img_char_dog.png";
import FishImage from "@/src/assets/character/img_char_fish.png";
import FoxImage from "@/src/assets/character/img_char_fox.png";
import GiraffeImage from "@/src/assets/character/img_char_giraffe.png";
import GooseImage from "@/src/assets/character/img_char_goose.png";
import RabbitImage from "@/src/assets/character/img_char_rabbit.png";
import TurtleImage from "@/src/assets/character/img_char_seaturtle.png";
import SnailImage from "@/src/assets/character/img_char_snail.png";
import TortoiseImage from "@/src/assets/character/img_char_tortoise.png";
import { COLORS } from "@/src/lib/colors";
import { hasApiBaseUrl } from "@/src/lib/api";
import {
  downloadElementAsImage,
  type ImageSaveData,
} from "@/src/lib/downloadElementAsImage";
import { getOnboardingSetup } from "@/src/lib/onboarding";
import {
  createRecommendationShareRoute,
  createRegionDetailRoute,
  ROUTES,
} from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";
import type {
  OnboardingDetailResponse,
  OnboardingStation,
} from "@/src/types/onboarding";
import type {
  CategoryScoreKey,
  RecommendationRegion,
  RecommendationPageStatus,
  RecommendationSummary,
} from "@/src/types/recommendation";

const CUSTOM_PRIORITY_STORAGE_KEY = "noroon:custom:priority-categories";
const DEFAULT_PRIORITY_CATEGORIES: CategoryScoreKey[] = [
  "traffic",
  "convenience",
  "safety",
  "noise",
];
const PERSONA_CHARACTER_IMAGE_MAP: Record<string, StaticImageData> = {
  강아지: DogImage,
  거위: GooseImage,
  고양이: CatImage,
  기린: GiraffeImage,
  달팽이: SnailImage,
  닭: ChickenImage,
  금붕어: FishImage,
  바다거북: TurtleImage,
  사슴: DeerImage,
  육지거북: TortoiseImage,
  여우: FoxImage,
  토끼: RabbitImage,
};

/**
 * @component CustomResultsView
 *
 * @returns {JSX.Element} - 사용자 취향 기반 추천 동네 결과 화면입니다.
 * @author 송은지
 */
export default function CustomResultsView({
  sharedResultId,
}: {
  sharedResultId?: string;
} = {}) {
  const router = useRouter();
  const desktopCaptureRef = useRef<HTMLDivElement | null>(null);
  const mobileCaptureRef = useRef<HTMLDivElement | null>(null);
  const [imageToSave, setImageToSave] = useState<ImageSaveData | null>(null);
  const [isSavingImage, setIsSavingImage] = useState(false);
  const [imageSaveError, setImageSaveError] = useState(false);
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

    const storedSession = sharedResultId ? null : getStoredSession();
    const recommendationPromise = sharedResultId
      ? getRecommendation(sharedResultId)
      : storedSession
        ? createRecommendation({
            priority_categories: getStoredCustomPriorityCategories(),
            session_id: storedSession.sessionId,
          })
        : Promise.reject(new Error("온보딩 정보를 찾을 수 없습니다."));

    recommendationPromise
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
  }, [reloadKey, sharedResultId]);

  useEffect(() => {
    if (sharedResultId || hasApiBaseUrl()) return;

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
  }, [sharedResultId]);

  const goHome = () =>
    router.push(getStoredSession() ? ROUTES.home : ROUTES.splash);
  const goToProtectedRoute = (route: string) =>
    router.push(getStoredSession() ? route : ROUTES.splash);
  const goDetail = (regionId: string) =>
    goToProtectedRoute(createRegionDetailRoute(regionId));
  const goMap = (regionId: string) =>
    goToProtectedRoute(
      `${ROUTES.home}?region=${encodeURIComponent(regionId)}&focus=region`,
    );
  const handleDownloadImage = async () => {
    const captureElement =
      window.innerWidth >= 1024
        ? desktopCaptureRef.current
        : mobileCaptureRef.current;

    if (!captureElement || isSavingImage) {
      return;
    }

    setImageSaveError(false);
    setIsSavingImage(true);
    try {
      await downloadElementAsImage({
        backgroundColor: COLORS.gray[800],
        element: captureElement,
        fileName: `noroon-custom-results-${createDownloadDateStamp()}.png`,
        onMobileImageReady: setImageToSave,
        padding: window.innerWidth >= 1024 ? 32 : 20,
      });
    } catch (error) {
      console.error("결과 화면 이미지 저장에 실패했습니다.", error);
      setImageSaveError(true);
    } finally {
      setIsSavingImage(false);
    }
  };
  const handleShare = async () => {
    if (status.state !== "success") return;

    const shareData = {
      title: "나만의 노른자 동네",
      text: "내 생활 조건에 맞는 추천 동네 결과를 확인해보세요.",
      url: `${window.location.origin}${createRecommendationShareRoute(status.data.request_id)}`,
    };

    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(shareData.url);
  };

  if (status.state === "loading") {
    return <CustomLoadingView redirectToResults={false} />;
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
  const targetStationLabel = createTargetStationLabel(
    status.data.targetStation ?? onboardingSetup?.target_station ?? null,
  );

  return (
    <main className="h-dvh overflow-hidden bg-gray-800 text-white desktop:min-w-[1024px]">
      <div className="flex h-full flex-col overflow-hidden desktop:hidden">
        <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center bg-gray-800 px-1">
          <BackButton className="text-white" onClick={() => router.back()} />
        </header>
        <div className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto px-4">
          <div className="flex flex-col gap-[52px] pb-7" ref={mobileCaptureRef}>
            <ResultHero mobile summary={summary} />
            <section className="flex flex-col gap-7">
              <ResultDivider title={summary.title} />
              <div className="flex flex-col gap-6">
                {regions.map((region) => (
                  <RegionCard
                    housingCost={region.housingCost}
                    housingCostLabel={region.housingCostLabel}
                    categoryScores={region.categoryScores}
                    className="!max-w-none"
                    destinationLabel={
                      targetStationLabel ?? region.destinationLabel
                    }
                    districtName={region.districtName}
                    key={region.id}
                    onDetailClick={() =>
                      goDetail(getRecommendationRegionCode(region))
                    }
                    onMapClick={() =>
                      goMap(getRecommendationRegionCode(region))
                    }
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
          <ListScrollArea
            className="flex-1 px-4"
            contentClassName="pt-[100px] pb-10"
          >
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
                      housingCost={region.housingCost}
                      housingCostLabel={region.housingCostLabel}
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
                      onMapClick={() =>
                        goMap(getRecommendationRegionCode(region))
                      }
                      rank={region.rank}
                      regionName={region.regionName}
                      travelTime={region.travelTime}
                      variant="map"
                    />
                  ))}
                </div>
              </section>
            </div>
          </ListScrollArea>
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
      <ImageSaveDialog
        error={imageSaveError}
        image={imageToSave}
        loading={isSavingImage}
        onClose={() => {
          setImageToSave(null);
          setImageSaveError(false);
        }}
      />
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
 * @param {OnboardingStation | null} station - 결과 생성 당시의 기준역입니다.
 * @returns {string | null} - 추천 카드에 표시할 기준 역 라벨입니다.
 * @example createTargetStationLabel({ station_id: "station_004", station_name: "수유역", lines: ["4"] })
 * @note 저장된 결과에 기준역이 없으면 기존 카드 라벨을 유지합니다.
 * @author 목소연
 */
function createTargetStationLabel(
  station: OnboardingStation | null,
): string | null {
  const stationName = station?.station_name;

  if (!stationName) {
    return null;
  }

  return `${stationName}까지`;
}

/**
 * @function getStoredCustomPriorityCategories
 *
 * @returns {CategoryScoreKey[]} - 추천 생성 API에 전달할 우선순위 카테고리입니다.
 * @example getStoredCustomPriorityCategories()
 * @note 저장된 우선순위가 없거나 손상된 경우 기본 우선순위를 사용합니다.
 * @author 목소연
 */
function getStoredCustomPriorityCategories(): CategoryScoreKey[] {
  if (typeof window === "undefined" || !("sessionStorage" in window)) {
    return DEFAULT_PRIORITY_CATEGORIES;
  }

  const rawPriorityCategories = window.sessionStorage.getItem(
    CUSTOM_PRIORITY_STORAGE_KEY,
  );

  if (!rawPriorityCategories) {
    return DEFAULT_PRIORITY_CATEGORIES;
  }

  try {
    const parsedPriorityCategories = JSON.parse(
      rawPriorityCategories,
    ) as unknown;

    if (
      Array.isArray(parsedPriorityCategories) &&
      parsedPriorityCategories.every(isCategoryScoreKey)
    ) {
      return parsedPriorityCategories;
    }

    return DEFAULT_PRIORITY_CATEGORIES;
  } catch {
    return DEFAULT_PRIORITY_CATEGORIES;
  }
}

/**
 * @function isCategoryScoreKey
 *
 * @param {unknown} value - 검사할 값입니다.
 * @returns {value is CategoryScoreKey} - 추천 우선순위 카테고리 여부입니다.
 * @example isCategoryScoreKey("traffic")
 * @author 목소연
 */
function isCategoryScoreKey(value: unknown): value is CategoryScoreKey {
  return (
    value === "traffic" ||
    value === "convenience" ||
    value === "safety" ||
    value === "noise"
  );
}

interface ResultStateViewProps {
  onHome?: () => void;
  onRetry?: () => void;
  state: "error" | "empty";
}

function ResultStateView({ onHome, onRetry, state }: ResultStateViewProps) {
  if (state === "error")
    return <PageError activeItem="recommend" theme="dark" onRetry={onRetry} />;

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
        <p className="text-gray-300 typo-body1-m-15">
          조건에 맞는 추천 동네가 없어요.
        </p>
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
  const personaImage = getPersonaCharacterImage(summary.persona.name);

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
        data-export-overlay
        height={168}
        priority
        src={personaImage}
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

/**
 * @function getPersonaCharacterImage
 *
 * @param {string} personaName - 추천 응답에서 받은 페르소나 캐릭터 이름입니다.
 * @returns {StaticImageData} - 결과 화면에 표시할 페르소나 캐릭터 이미지입니다.
 * @example getPersonaCharacterImage("바다거북")
 * @note 매핑되지 않은 페르소나는 기존 바다거북 이미지를 fallback으로 사용합니다.
 * @author 목소연
 */
function getPersonaCharacterImage(personaName: string): StaticImageData {
  const normalizedPersonaName = personaName.trim().replace(/\s/g, "");

  return (
    Object.entries(PERSONA_CHARACTER_IMAGE_MAP).find(([keyword]) =>
      normalizedPersonaName.includes(keyword),
    )?.[1] ?? TurtleImage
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
        leftIcon={<DownloadIcon size={20} />}
        onClick={onDownload}
        size="l"
        state="icon"
        variant="outline"
      />
      <Button
        aria-label="결과 공유"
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
    </div>
  );
}
