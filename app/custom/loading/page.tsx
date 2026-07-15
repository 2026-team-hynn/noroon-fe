import Link from "next/link";
import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";
import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "맞춤 동네 찾는 중 | NOROON",
};

/**
 * @component CustomLoadingPage
 *
 * @returns {JSX.Element} - 맞춤 결과 계산 중간 로딩 페이지입니다.
 * @note 설정 화면에서 결과 화면으로 넘어가는 전환 상태를 담당합니다.
 * @author noroon-fe
 */
export default function CustomLoadingPage() {
  return (
    <PageShell
      description="사용자의 조건을 기반으로 맞는 노른자 동네를 찾는 중간 화면입니다."
      eyebrow="LOADING"
      title="딱 맞는 노른자 동네를 찾는 중이에요"
    >
      <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
        <div className="size-4 animate-pulse rounded-full bg-pri-500" />
        <p className="typo-body1-m-15 text-gray-700">
          조건에 맞는 지역 후보를 계산하고 있습니다.
        </p>
      </div>
      <Link
        className="rounded-lg bg-pri-500 px-5 py-3 text-center text-sm font-bold text-gray-900"
        href={ROUTES.customResults}
      >
        결과 보기
      </Link>
    </PageShell>
  );
}
