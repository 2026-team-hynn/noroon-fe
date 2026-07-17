import Link from "next/link";
import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";
import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "맞춤 동네 설정 | NOROON",
};

/**
 * @component CustomSettingsPage
 *
 * @returns {JSX.Element} - 맞춤 동네 추천을 위한 우선순위 설정 페이지입니다.
 * @note 사용자가 중요하게 보는 지역 조건을 순위로 설정합니다.
 * @author noroon-fe
 */
export default function CustomSettingsPage() {
  return (
    <PageShell
      description="나에게 중요한 동네 조건의 우선순위를 설정하는 화면입니다."
      eyebrow="CUSTOM"
      title="나만의 노른자 동네 취향"
    >
      <div className="grid gap-3">
        {["교통", "생활 편의", "안전", "소음", "인구 특성"].map(
          (label, index) => (
            <div
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4"
              key={label}
            >
              <span>{index + 1}순위</span>
              <strong>{label}</strong>
            </div>
          ),
        )}
      </div>
      <Link
        className="rounded-lg bg-pri-500 px-5 py-3 text-center text-sm font-bold text-gray-900"
        href={ROUTES.customLoading}
      >
        결과 보기
      </Link>
    </PageShell>
  );
}
