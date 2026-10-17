"use client";

import DocumentScrollbar from "@/components/common/DocumentScrollbar";
import type { CSSProperties, TouchEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import desktopMockup1 from "@/src/assets/mockup/img_mockup_desktop_1.png";
import desktopMockup2 from "@/src/assets/mockup/img_mockup_desktop_2.png";
import desktopMockup3 from "@/src/assets/mockup/img_mockup_desktop_3.png";
import desktopMockup4 from "@/src/assets/mockup/img_mockup_desktop_4.png";
import mobileMockup1 from "@/src/assets/mockup/img_mockup_mobile_1.png";
import mobileMockup2 from "@/src/assets/mockup/img_mockup_mobile_2.png";
import mobileMockup3 from "@/src/assets/mockup/img_mockup_mobile_3.png";
import mobileMockup4 from "@/src/assets/mockup/img_mockup_mobile_4.png";
import { COLORS } from "@/src/lib/colors";
import { markInitialSetupStarted } from "@/src/lib/first-home-tooltip";
import { getStoredOnboardingDetail } from "@/src/lib/onboarding";
import { MEDIA_QUERIES } from "@/src/lib/responsive";
import { ROUTES } from "@/src/lib/routes";
import { getStoredSession } from "@/src/lib/session";

interface TutorialItem {
  title: string;
  description: string;
  mobileMockup: StaticImageData;
  desktopMockup: StaticImageData;
}

type OnboardingColorStyle = CSSProperties &
  Record<`--onboarding-${string}`, string>;

const TUTORIAL_ITEMS: TutorialItem[] = [
  {
    title: "지도로 둘러보는 노른자 동네",
    description:
      "지역별 노른 점수와 주요 정보를 지도에서 확인하고\n관심 있는 동네를 쉽게 찾아볼 수 있어요.",
    mobileMockup: mobileMockup1,
    desktopMockup: desktopMockup1,
  },
  {
    title: "3개 동네까지 한눈에 비교",
    description:
      "노른 점수와 세부 데이터를 바탕으로\n동네 간의 차이를 한눈에 비교할 수 있어요.",
    mobileMockup: mobileMockup2,
    desktopMockup: desktopMockup2,
  },
  {
    title: "나만의 노른자 동네 조건 설정",
    description:
      "보증금, 월세, 출퇴근 시간 등\n원하는 조건을 자유롭게 설정할 수 있어요.",
    mobileMockup: mobileMockup3,
    desktopMockup: desktopMockup3,
  },
  {
    title: "숫자로 확인하는 지역 정보",
    description:
      "평균 월세와 소음, 안전, 생활 편의 점수까지\n객관적인 데이터로 확인할 수 있어요.",
    mobileMockup: mobileMockup4,
    desktopMockup: desktopMockup4,
  },
];

const MOBILE_SLIDE_TRANSLATE_CLASS = [
  "translate-x-0",
  "-translate-x-full",
  "-translate-x-[200%]",
  "-translate-x-[300%]",
] as const;
const MOBILE_SWIPE_MIN_DISTANCE = 50;

/**
 * @function createOnboardingColorStyle
 *
 * @returns {OnboardingColorStyle} - 온보딩 페이지에서 사용하는 컬러팔레트 CSS variable입니다.
 * @example createOnboardingColorStyle()
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createOnboardingColorStyle(): OnboardingColorStyle {
  return {
    "--onboarding-bg": COLORS.common.white,
    "--onboarding-text": COLORS.common.black,
    "--onboarding-title": COLORS.pri[800],
    "--onboarding-muted": COLORS.gray[400],
    "--onboarding-mock-bg": COLORS.gray[100],
    "--onboarding-mock-border": COLORS.common.black,
    "--onboarding-dot-active": COLORS.pri[700],
    "--onboarding-dot": COLORS.gray[200],
  };
}

/**
 * @function requestLocationPermission
 *
 * @returns {Promise<void>} - 위치 정보 권한 요청 완료 여부와 무관하게 resolve되는 Promise입니다.
 * @example await requestLocationPermission()
 * @note 브라우저 내장 위치 정보 권한 프롬프트를 호출하기 위한 함수입니다.
 * @author 목소연
 */
function requestLocationPermission(): Promise<void> {
  if (!("geolocation" in navigator)) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      () => resolve(),
      () => resolve(),
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5000,
      },
    );
  });
}

/**
 * @component OnboardingFlow
 *
 * @returns {JSX.Element} - 모바일 슬라이드형, 데스크탑 스크롤형 온보딩 UI입니다.
 * @example <OnboardingFlow />
 * @note 모바일 마지막 단계의 다음 버튼과 데스크탑 페이지 진입 시 위치 권한 요청을 시도합니다.
 * @author 목소연
 */
export default function OnboardingFlow() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const onboardingColorStyle = useMemo(() => createOnboardingColorStyle(), []);
  const isLastSlide = activeIndex === TUTORIAL_ITEMS.length - 1;

  useEffect(() => {
    const desktopMediaQuery = window.matchMedia(MEDIA_QUERIES.desktop);

    if (desktopMediaQuery.matches) {
      void requestLocationPermission();
    }
  }, []);

  const goToSetup = () => {
    const sessionId = getStoredSession()?.sessionId;

    if (sessionId && !getStoredOnboardingDetail(sessionId)) {
      markInitialSetupStarted(sessionId);
    }

    router.push(ROUTES.setup);
  };

  const handleSkip = goToSetup;

  const handleNext = async () => {
    if (!isLastSlide) {
      setActiveIndex((currentIndex) =>
        Math.min(TUTORIAL_ITEMS.length - 1, currentIndex + 1),
      );
      return;
    }

    await requestLocationPermission();
    goToSetup();
  };

  const handlePrevious = () => {
    setActiveIndex((currentIndex) => Math.max(0, currentIndex - 1));
  };

  return (
    <main
      className="min-h-dvh bg-[var(--onboarding-bg)] text-[var(--onboarding-text)]"
      style={onboardingColorStyle}
    >
      <MobileOnboarding
        activeIndex={activeIndex}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onSkip={handleSkip}
      />
      <DesktopOnboarding onSkip={handleSkip} />
    </main>
  );
}

interface MobileOnboardingProps {
  activeIndex: number;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
}

/**
 * @component MobileOnboarding
 *
 * @param {MobileOnboardingProps} props - 현재 튜토리얼 index와 이동 핸들러입니다.
 * @returns {JSX.Element} - 모바일 단계형 온보딩 UI입니다.
 * @example <MobileOnboarding activeIndex={0} onNext={handleNext} onPrevious={handlePrevious} onSkip={handleSkip} />
 * @note 버튼과 가로 스와이프로 슬라이드를 전환하며 Status Bar는 제외합니다.
 * @author 목소연
 */
function MobileOnboarding({
  activeIndex,
  onNext,
  onPrevious,
  onSkip,
}: MobileOnboardingProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStartRef.current =
      event.touches.length === 1 && touch
        ? { x: touch.clientX, y: touch.clientY }
        : null;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;

    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (
      Math.abs(deltaX) < MOBILE_SWIPE_MIN_DISTANCE ||
      Math.abs(deltaX) <= Math.abs(deltaY) * 1.25
    ) {
      return;
    }

    if (deltaX < 0) onNext();
    else onPrevious();
  };

  return (
    <section className="flex h-dvh flex-col overflow-hidden desktop:hidden">
      <AppHeader onCtaClick={onSkip} variant="skip" />

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-6 pt-4">
        <div
          className="flex min-h-0 flex-1 touch-pan-y flex-col items-center gap-[23.37px] overflow-hidden"
          onTouchCancel={() => {
            touchStartRef.current = null;
          }}
          onTouchEnd={handleTouchEnd}
          onTouchStart={handleTouchStart}
        >
          <div className="w-full shrink-0 overflow-hidden">
            <div
              className={`flex transition-transform duration-500 ease-out motion-reduce:transition-none ${MOBILE_SLIDE_TRANSLATE_CLASS[activeIndex]}`}
            >
              {TUTORIAL_ITEMS.map((item, index) => (
                <div
                  aria-hidden={index !== activeIndex}
                  className="w-full shrink-0"
                  key={item.title}
                >
                  <TutorialText
                    className="w-full px-0"
                    item={item}
                    textAlign="center"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex min-h-0 w-full flex-1 flex-col items-center gap-4 overflow-hidden">
            <MockImageViewport activeIndex={activeIndex} />
            <CarouselDots activeIndex={activeIndex} />
          </div>
        </div>

        <div className="mt-4">
          <Button
            className="w-full"
            leftIcon={null}
            onClick={onNext}
            rightIcon={null}
            size="l"
            variant="pri"
          >
            {activeIndex === TUTORIAL_ITEMS.length - 1 ? "시작하기" : "다음"}
          </Button>
        </div>
      </div>
    </section>
  );
}

interface DesktopOnboardingProps {
  onSkip: () => void;
}

/**
 * @component DesktopOnboarding
 *
 * @param {DesktopOnboardingProps} props - 온보딩을 건너뛰는 핸들러입니다.
 * @returns {JSX.Element} - 데스크탑 스크롤형 온보딩 UI입니다.
 * @example <DesktopOnboarding onSkip={handleSkip} />
 * @note 브라우저 탭/주소창 컨텐츠는 실제 앱 구현에서 제외합니다.
 * @author 목소연
 */
function DesktopOnboarding({ onSkip }: DesktopOnboardingProps) {
  return (
    <section className="hidden min-h-dvh desktop:flex desktop:flex-col">
      <DocumentScrollbar theme="light" />
      <div className="mx-auto flex w-full max-w-[1024px] flex-col gap-10 px-4 pb-20 pt-5">
        <AppHeader
          className="sticky top-0 z-20 desktop:h-14"
          onCtaClick={onSkip}
          variant="skip"
        />
        <div className="flex flex-col gap-16">
          {TUTORIAL_ITEMS.map((item, index) => (
            <DesktopTutorialSection
              isReversed={index % 2 === 1}
              item={item}
              key={item.title}
            />
          ))}
        </div>
      </div>
      <div className="flex w-full justify-center px-4 pt-3 pb-5">
        <Button
          className="w-full max-w-[656px]"
          leftIcon={null}
          onClick={onSkip}
          rightIcon={null}
          size="l"
          variant="pri"
        >
          시작하기
        </Button>
      </div>
    </section>
  );
}

interface DesktopTutorialSectionProps {
  item: TutorialItem;
  isReversed: boolean;
}

/**
 * @component DesktopTutorialSection
 *
 * @param {DesktopTutorialSectionProps} props - 튜토리얼 내용과 좌우 배치 방향입니다.
 * @returns {JSX.Element} - 데스크탑 온보딩의 튜토리얼 섹션입니다.
 * @example <DesktopTutorialSection item={item} isReversed={false} />
 * @note 목업 원본 비율을 유지하며 피그마 규격인 572×388px 영역에 표시합니다.
 * @author 목소연
 */
function DesktopTutorialSection({
  isReversed,
  item,
}: DesktopTutorialSectionProps) {
  return (
    <article
      className={`flex w-full items-center gap-[100px] ${
        isReversed ? "flex-row-reverse" : ""
      }`}
    >
      <div className="relative h-[388px] w-[572px] shrink-0 overflow-hidden">
        <Image
          alt={`${item.title} 데스크탑 목업`}
          className="object-contain"
          fill
          sizes="572px"
          src={item.desktopMockup}
        />
      </div>
      <TutorialText className="min-w-0 flex-1" item={item} textAlign="left" />
    </article>
  );
}

interface TutorialTextProps {
  item: TutorialItem;
  textAlign: "center" | "left";
  className?: string;
}

/**
 * @component TutorialText
 *
 * @param {TutorialTextProps} props - 튜토리얼 텍스트와 정렬 방식입니다.
 * @returns {JSX.Element} - 온보딩 튜토리얼 제목과 설명입니다.
 * @example <TutorialText item={item} textAlign="center" />
 * @note 모바일/데스크탑 공통 텍스트 영역입니다.
 * @author 목소연
 */
function TutorialText({ className = "", item, textAlign }: TutorialTextProps) {
  return (
    <div
      className={`flex flex-col gap-3 whitespace-pre-line ${
        textAlign === "center"
          ? "items-center text-center"
          : "items-start text-left"
      } ${className}`}
    >
      <h1 className="typo-head1-m-24 text-[var(--onboarding-title)] desktop:typo-head1-sb-24">
        {item.title}
      </h1>
      <p className="typo-body1-r-15 text-[var(--onboarding-text)]">
        {item.description}
      </p>
    </div>
  );
}

/**
 * @component MockImageViewport
 *
 * @param {{ activeIndex: number }} props - 현재 튜토리얼 인덱스입니다.
 * @returns {JSX.Element} - 모바일 튜토리얼 목업 이미지입니다.
 * @example <MockImageViewport activeIndex={0} />
 * @note 텍스트와 같은 거리로 이동하며 남은 세로 영역에 목업 비율을 맞춥니다.
 * @author 목소연
 */
function MockImageViewport({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="relative min-h-0 w-full flex-1 overflow-hidden">
      <div
        className={`flex h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none ${MOBILE_SLIDE_TRANSLATE_CLASS[activeIndex]}`}
      >
        {TUTORIAL_ITEMS.map((item, index) => (
          <div
            aria-hidden={index !== activeIndex}
            className="flex h-full min-h-0 w-full shrink-0 items-center justify-center overflow-hidden"
            key={item.title}
          >
            <Image
              alt={`${item.title} 모바일 목업`}
              className="h-full w-auto max-w-none object-contain"
              draggable={false}
              loading={index === 0 ? undefined : "eager"}
              priority={index === 0}
              src={item.mobileMockup}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface CarouselDotsProps {
  activeIndex: number;
}

/**
 * @component CarouselDots
 *
 * @param {CarouselDotsProps} props - 현재 활성화된 튜토리얼 index입니다.
 * @returns {JSX.Element} - 모바일 튜토리얼 진행 상태를 보여주는 dot indicator입니다.
 * @example <CarouselDots activeIndex={0} />
 * @note active dot은 pri_700, inactive dot은 gray_200을 사용합니다.
 * @author 목소연
 */
function CarouselDots({ activeIndex }: CarouselDotsProps) {
  return (
    <div className="flex items-center gap-1">
      {TUTORIAL_ITEMS.map((item, index) => (
        <span
          aria-label={`${index + 1}번째 튜토리얼`}
          className={`size-2 rounded-full ${
            index === activeIndex
              ? "bg-[var(--onboarding-dot-active)]"
              : "bg-[var(--onboarding-dot)]"
          }`}
          key={item.title}
        />
      ))}
    </div>
  );
}
