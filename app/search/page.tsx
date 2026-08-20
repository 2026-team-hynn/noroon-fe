import type { Metadata } from "next";

import SearchFlow from "@/components/search/SearchFlow";

export const metadata: Metadata = {
  title: "검색 | NOROON",
};

/**
 * @component SearchPage
 *
 * @returns {JSX.Element} - 지역 검색과 검색 목록을 확인하는 페이지입니다.
 * @note 상단 검색창, 최근 검색, 자주 검색되는 목록을 배치합니다.
 * @author 목소연
 */
export default function SearchPage() {
  return <SearchFlow />;
}
