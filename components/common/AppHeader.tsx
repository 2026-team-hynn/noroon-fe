import Link from "next/link";

import { ROUTES } from "@/src/lib/routes";

/**
 * @component AppHeader
 *
 * @returns {JSX.Element} - 노른 서비스의 기본 상단 내비게이션입니다.
 * @note 라우트 구조 검증을 위한 공통 헤더입니다.
 * @author noroon-fe
 */
export default function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
      <Link className="typo-head2-sb-20 tracking-normal" href={ROUTES.home}>
        노른
      </Link>
      <nav className="flex items-center gap-4 text-sm font-medium text-gray-600">
        <Link href={ROUTES.search}>검색</Link>
        <Link href={ROUTES.rankings}>랭킹</Link>
        <Link href={ROUTES.customSettings}>맞춤 추전</Link>
      </nav>
    </header>
  );
}
