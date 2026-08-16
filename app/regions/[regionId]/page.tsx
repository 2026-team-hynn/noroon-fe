import type { Metadata } from "next";

import RegionDetailView from "@/components/region-detail/RegionDetailView";

export const metadata: Metadata = {
  title: "지역 상세 | NOROON",
};

/**
 * @component RegionDetailPage
 *
 * @returns {JSX.Element} - 지역의 세부 분석 정보를 제공하는 페이지입니다.
 * @note 홈 바텀시트의 상세 분석 버튼을 통해 진입합니다.
 * @author 송은지
 */
export default function RegionDetailPage() {
  return <RegionDetailView />;
}
