import type { Metadata } from "next";

import CompareView from "@/components/compare/CompareView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "지역 비교 | NOROON",
};

/**
 * @component ComparePage
 *
 * @returns {JSX.Element} - 여러 지역의 비교 결과를 확인하는 페이지입니다.
 * @note 비교함에 담은 2~3개 지역의 주요 지표를 나란히 보여줍니다.
 * @author 목소연
 */
export default function ComparePage() {
  return <CompareView />;
}
