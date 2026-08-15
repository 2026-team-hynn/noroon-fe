"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppHeader from "@/components/common/AppHeader";
import Button from "@/components/common/Button";
import { COLORS } from "@/src/lib/colors";
import { MEDIA_QUERIES } from "@/src/lib/responsive";
import { ROUTES } from "@/src/lib/routes";

interface TutorialItem {
  title: string;
  description: string;
}

type OnboardingColorStyle = CSSProperties &
  Record<`--onboarding-${string}`, string>;

const TUTORIAL_ITEMS: TutorialItem[] = [
  {
    title: "데이터로 동네를 비교해 보세요",
    description:
      "소음, 안전, 생활편의, 교통, 인구특성까지\n객관적인 점수로 확인할 수 있어요",
  },
  {
    title: "내 조건에 맞는 동네를 찾아보세요",
    description: "월세, 출퇴근 시간, 생활 인프라를\n한 번에 비교할 수 있어요.",
  },
  {
    title: "나에게 맞는 동네를 추천해 드려요",
    description:
      "집 보러 가기 전,\n나만의 조건을 반영해 최적의 동네를 찾아드려요.",
  },
  {
    title: "동네 랭킹으로 빠르게 비교해 보세요",
    description:
      "서울시와 지역구별 데이터를 기반으로\n동네 순위를 확인할 수 있어요.",
  },
];

const MOBILE_SLIDE_TRANSLATE_CLASS = [
  "translate-x-0",
  "-translate-x-full",
  "-translate-x-[200%]",
  "-translate-x-[300%]",
] as const;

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

  const handleSkip = () => {
    router.push(ROUTES.setup);
  };

  const handleNext = async () => {
    if (!isLastSlide) {
      setActiveIndex((currentIndex) => currentIndex + 1);
      return;
    }

    await requestLocationPermission();
    router.push(ROUTES.setup);
  };

  return (
    <main
      className="min-h-dvh bg-[var(--onboarding-bg)] text-[var(--onboarding-text)]"
      style={onboardingColorStyle}
    >
      <MobileOnboarding
        activeIndex={activeIndex}
        onNext={handleNext}
        onSkip={handleSkip}
      />
      <DesktopOnboarding onSkip={handleSkip} />
    </main>
  );
}

interface MobileOnboardingProps {
  activeIndex: number;
  onNext: () => void;
  onSkip: () => void;
}

/**
 * @component MobileOnboarding
 *
 * @param {MobileOnboardingProps} props - 현재 튜토리얼 index와 이동 핸들러입니다.
 * @returns {JSX.Element} - 모바일 단계형 온보딩 UI입니다.
 * @example <MobileOnboarding activeIndex={0} onNext={handleNext} onSkip={handleSkip} />
 * @note Status Bar와 Tabs Mode Compact는 실제 앱 구현에서 제외합니다.
 * @author 목소연
 */
function MobileOnboarding({
  activeIndex,
  onNext,
  onSkip,
}: MobileOnboardingProps) {
  return (
    <section className="flex h-dvh flex-col overflow-hidden desktop:hidden">
      <AppHeader onCtaClick={onSkip} variant="skip" />

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-6 pt-4">
        <div className="flex min-h-0 flex-1 flex-col items-center gap-12 overflow-hidden">
          <div className="w-full shrink-0 overflow-hidden">
            <div
              className={`flex transition-transform duration-500 ease-out ${MOBILE_SLIDE_TRANSLATE_CLASS[activeIndex]}`}
            >
              {TUTORIAL_ITEMS.map((item) => (
                <TutorialText
                  className="w-full shrink-0 px-0"
                  item={item}
                  key={item.title}
                  textAlign="center"
                />
              ))}
            </div>
          </div>

          <div className="flex min-h-0 w-full flex-1 flex-col items-center overflow-hidden">
            <MockImageViewport />
          </div>
        </div>

        <div className="mt-auto flex flex-col items-center gap-4">
          <CarouselDots activeIndex={activeIndex} />
          <Button
            className="w-full"
            leftIcon={null}
            onClick={onNext}
            rightIcon={null}
            size="l"
            variant="pri"
          >
            다음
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
      <AppHeader
        className="mx-auto max-w-[1024px]"
        onCtaClick={onSkip}
        variant="skip"
      />

      <div className="mx-auto flex w-full max-w-[1024px] flex-col gap-16 px-4 pb-20 pt-10">
        {TUTORIAL_ITEMS.map((item, index) => (
          <DesktopTutorialSection
            isReversed={index % 2 === 1}
            item={item}
            key={item.title}
          />
        ))}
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
 * @note mock 영역은 추후 실제 목업 이미지로 교체하기 위한 placeholder입니다.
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
      <div className="h-[300px] w-[572px] shrink-0 rounded-[14px] bg-[var(--onboarding-mock-bg)]" />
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
 * @returns {JSX.Element} - 모바일 튜토리얼 목업 이미지 placeholder입니다.
 * @example <MockImageViewport />
 * @note 좌우 여백 60px 기준의 가로폭을 유지하고, 남은 세로 영역 밖으로 넘치는 이미지는 숨깁니다.
 * @author 목소연
 */
function MockImageViewport() {
  return (
    <div className="flex min-h-0 w-full flex-1 justify-center overflow-hidden px-[44px]">
      <div className="aspect-[240/340] w-full max-w-[calc(100vw-120px)] shrink-0 rounded-t-[24px] border-x-8 border-t-8 border-[var(--onboarding-mock-border)] bg-[var(--onboarding-bg)]" />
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
