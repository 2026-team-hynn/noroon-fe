import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "검색 | NOROON",
};

/**
 * @component SearchPage
 *
 * @returns {JSX.Element} - 지역 검색과 검색 목록을 확인하는 페이지입니다.
 * @note 상단 검색창, 최근 검색, 자주 검색되는 목록을 배치합니다.
 * @author noroon-fe
 */
export default function SearchPage() {
  return (
    <PageShell
      description="지역명 검색, 최근 검색 목록, 오늘 뜨는 동네 목록을 제공하는 화면입니다."
      eyebrow="SEARCH"
      title="검색"
    />
  );
}
