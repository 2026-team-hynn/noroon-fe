import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "지역 상세 | NOROON",
};

/**
 * @component RegionDetailPage
 *
 * @returns {JSX.Element} - 지역의 세부 분석 정보를 제공하는 페이지입니다.
 * @note 홈 바텀시트의 상세 분석 버튼을 통해 진입합니다.
 * @author noroon-fe
 */
export default function RegionDetailPage() {
  return (
    <PageShell
      description="지역의 세부 분석 정보를 제공하는 화면입니다."
      eyebrow="REGION DETAIL"
      title="지역 상세"
    />
  );
}
