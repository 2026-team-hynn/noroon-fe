import Link from "next/link";
import type { Metadata } from "next";

import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "홈 | NOROON",
};

/**
 * @component HomePage
 *
 * @returns {JSX.Element} - 지도 중심의 메인 홈 페이지입니다.
 * @note 지도 탐색, 지역 선택, 바텀시트 진입을 담당할 화면입니다.
 * @author 목소연
 */
export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-pri-50 text-gray-900">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,194,5,0.18)_1px,transparent_1px),linear-gradient(rgba(255,194,5,0.18)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <header className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-5 py-4">
        <Link className="typo-head2-sb-20" href={ROUTES.home}>
          노른
        </Link>
        <div className="flex items-center gap-2">
          <Link
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold shadow-sm"
            href={ROUTES.search}
          >
            검색
          </Link>
          <Link
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white shadow-sm"
            href={ROUTES.customSettings}
          >
            맞춤 추천
          </Link>
        </div>
      </header>
    </main>
  );
}
