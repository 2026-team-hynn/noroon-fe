"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import IcLogoType from "@/src/assets/logo/ic_logo_type.svg";
import { ROUTES } from "@/src/lib/routes";

const SPLASH_DURATION_MS = 1200;

/**
 * @component SplashScreen
 *
 * @returns {JSX.Element} - 초기 진입 시 로고를 잠깐 보여준 뒤 온보딩으로 이동하는 화면입니다.
 * @note 추후 온보딩 완료 여부가 저장되면 이동 목적지를 홈으로 분기할 수 있습니다.
 * @author noroon-fe
 */
export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      router.replace(ROUTES.onboarding);
    }, SPLASH_DURATION_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center text-gray-900">
      <div className="flex flex-col items-center text-center">
        <IcLogoType className="h-auto w-40" />
        <p className="typo-body3-m-13 mt-4 text-gray-600">
          좋은 집보다 좋은 동네
          <br />
          당신만의 노른존을 찾아요
        </p>
      </div>
    </main>
  );
}
