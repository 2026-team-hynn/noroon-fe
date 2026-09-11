import type { Metadata } from "next";

import OnboardingFlow from "@/components/onboarding/OnboardingFlow";

export const metadata: Metadata = {
  title: "시작하기 | NOROON",
};

/**
 * @component OnboardingPage
 *
 * @returns {JSX.Element} - 서비스 소개와 위치 정보 활용 동의를 진행하는 온보딩 페이지입니다.
 * @note 모바일은 단계형 슬라이드, 데스크탑은 스크롤형 튜토리얼로 제공합니다.
 * @author 목소연
 */
export default function OnboardingPage() {
  return <OnboardingFlow />;
}
