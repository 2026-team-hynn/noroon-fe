import type { Metadata } from "next";

import CustomResultsView from "@/components/custom/CustomResultsView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "맞춤 동네 결과 | NOROON",
};

/**
 * @component CustomResultsPage
 *
 * @returns {JSX.Element} - 사용자 조건 기반 추천 결과 페이지입니다.
 * @note 추천 지역 목록과 추천 근거를 함께 보여줍니다.
 * @author 송은지
 */
export default function CustomResultsPage() {
  return <CustomResultsView />;
}
