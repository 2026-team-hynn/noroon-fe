"use client";

import type { CSSProperties } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

import useSessionBootstrap from "@/hooks/useSessionBootstrap";
import IcLogoType from "@/src/assets/logo/ic_logo_type.svg";
import { COLORS } from "@/src/lib/colors";
import { ROUTES } from "@/src/lib/routes";

const SPLASH_DURATION_MS = 1200;

type SplashColorStyle = CSSProperties & Record<`--splash-${string}`, string>;

/**
 * @function createSplashColorStyle
 *
 * @returns {SplashColorStyle} - 시작 페이지에서 사용하는 컬러팔레트 CSS variable입니다.
 * @example createSplashColorStyle()
 * @note Tailwind arbitrary class가 참조할 CSS variable을 생성합니다.
 * @author 목소연
 */
function createSplashColorStyle(): SplashColorStyle {
  return {
    "--splash-bg": COLORS.common.white,
    "--splash-text": COLORS.common.black,
    "--splash-copy": COLORS.secon[900],
    "--splash-error": COLORS.red[500],
  };
}

/**
 * @component SplashScreen
 *
 * @returns {JSX.Element} - 초기 진입 시 로고를 잠깐 보여준 뒤 세션 상태에 따라 이동하는 화면입니다.
 * @note 세션이 없으면 세션 생성 후 온보딩으로, 세션이 있으면 홈으로 이동합니다.
 * @author 목소연
 */
export default function SplashScreen() {
  const router = useRouter();
  const { bootstrapSession, errorMessage } = useSessionBootstrap();
  const splashColorStyle = createSplashColorStyle();

  useEffect(() => {
    let isMounted = true;

    const timerId = window.setTimeout(() => {
      bootstrapSession()
        .then(({ userStatus }) => {
          if (!isMounted) {
            return;
          }

          router.replace(
            userStatus === "existing" ? ROUTES.home : ROUTES.onboarding,
          );
        })
        .catch(() => {
          if (!isMounted) {
            return;
          }

          router.replace(ROUTES.onboarding);
        });
    }, SPLASH_DURATION_MS);

    return () => {
      isMounted = false;
      window.clearTimeout(timerId);
    };
  }, [bootstrapSession, router]);

  return (
    <main
      className="relative flex min-h-dvh overflow-hidden bg-[var(--splash-bg)] text-[var(--splash-text)]"
      style={splashColorStyle}
    >
      <div className="flex min-h-dvh w-full flex-col desktop:hidden">
        <SplashContent errorMessage={errorMessage} />
      </div>

      <div className="hidden min-h-dvh w-full flex-col desktop:flex">
        <SplashContent errorMessage={errorMessage} />
      </div>
    </main>
  );
}

interface SplashContentProps {
  errorMessage: string | null;
}

/**
 * @component SplashContent
 *
 * @param {SplashContentProps} props - 세션 초기화 에러 메시지입니다.
 * @returns {JSX.Element} - 시작 페이지 중앙 로고와 서비스 카피입니다.
 * @example <SplashContent errorMessage={null} />
 * @note 모바일과 데스크탑에서 공통으로 사용하는 스플래시 핵심 콘텐츠입니다.
 * @author 목소연
 */
function SplashContent({ errorMessage }: SplashContentProps) {
  return (
    <section className="flex min-h-0 flex-1 items-center justify-center px-5">
      <div className="flex w-[200px] flex-col items-center gap-5 text-center">
        <IcLogoType aria-label="NOROON" className="h-8 w-[200px]" />
        <p className="typo-body1-sb-15 text-[var(--splash-copy)]">
          좋은 집보다 좋은 동네
          <br />
          당신만의 노른자 땅을 찾아서
        </p>
        {errorMessage && (
          <p className="typo-caption1-r-11 text-[var(--splash-error)]">
            {errorMessage}
          </p>
        )}
      </div>
    </section>
  );
}
