import Link from "next/link";
import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";
import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "시작하기 | NOROON",
};

/**
 * @component OnboardingPage
 *
 * @returns {JSX.Element} - 서비스 소개와 데이터 활용 안내를 제공하는 온보딩 페이지입니다.
 * @note 위치 기반 생활 정보 활용 안내 후 초기 설정으로 이동합니다.
 * @author noroon-fe
 */
export default function OnboardingPage() {
  return (
    <PageShell
      description="서비스 소개와 데이터 활용 안내를 제공하는 화면입니다."
      eyebrow="ONBOARDING"
      title="온보딩 페이지"
    >
      <Link
        className="rounded-lg bg-pri-500 px-5 py-3 text-center text-sm font-bold text-gray-900"
        href={ROUTES.setup}
      >
        다음
      </Link>
    </PageShell>
  );
}
