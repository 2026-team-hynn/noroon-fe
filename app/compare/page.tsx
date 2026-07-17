import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "지역 비교 | NOROON",
};

/**
 * @component ComparePage
 *
 * @returns {JSX.Element} - 여러 지역의 비교 결과를 확인하는 페이지입니다.
 * @note 비교함에 담은 2~3개 지역의 주요 지표를 나란히 보여줍니다.
 * @author noroon-fe
 */
export default function ComparePage() {
  return (
    <PageShell
      description="2~3개의 지역을 비교함에 담아 점수, 교통, 예산, 생활 조건을 비교하는 화면입니다."
      eyebrow="COMPARE"
      title="지역 비교"
    />
  );
}
