import Link from "next/link";
import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";
import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "초기 설정 | NOROON",
};

/**
 * @component SetupPage
 *
 * @returns {JSX.Element} - 초기 탐색 조건을 입력하는 설정 페이지입니다.
 * @note 보증금, 월 주거비, 자주 가는 지역, 이동 시간을 순차적으로 설정합니다.
 * @author noroon-fe
 */
export default function SetupPage() {
  return (
    <PageShell
      description="보증금과 월 주거비, 자주 방문하는 지하철 역과 최대 이동 시간을 입력하는 초기 설정 화면입니다."
      eyebrow="SETUP"
      title="셋업 페이지"
    >
      <Link
        className="rounded-lg bg-pri-500 px-5 py-3 text-center text-sm font-bold text-gray-900"
        href={ROUTES.home}
      >
        완료
      </Link>
    </PageShell>
  );
}
