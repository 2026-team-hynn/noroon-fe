"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import useSessionBootstrap from "@/hooks/useSessionBootstrap";
import IcLogoType from "@/src/assets/logo/ic_logo_type.svg";
import { ROUTES } from "@/src/lib/routes";

const SPLASH_DURATION_MS = 1200;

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
    <main className="flex min-h-screen items-center justify-center text-gray-900">
      <div className="flex flex-col items-center text-center">
        <IcLogoType className="h-auto w-40" />
        <p className="typo-body3-m-13 mt-4 text-gray-600">
          좋은 집보다 좋은 동네
          <br />
          당신만의 노른존을 찾아요
        </p>
        {errorMessage && (
          <p className="typo-caption1-r-11 mt-3 text-red-500">{errorMessage}</p>
        )}
      </div>
    </main>
  );
}
