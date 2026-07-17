import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "맞춤 동네 결과 | NOROON",
};

/**
 * @component CustomResultsPage
 *
 * @returns {JSX.Element} - 사용자 조건 기반 추천 결과 페이지입니다.
 * @note 추천 지역 목록과 추천 근거를 함께 보여줍니다.
 * @author noroon-fe
 */
export default function CustomResultsPage() {
  return (
    <PageShell
      description="사용자가 설정한 취향과 조건을 기반으로 추천된 동네와 추천 근거를 보여주는 결과 화면입니다."
      eyebrow="RESULT"
      title="나에게 맞는 노른자 동네"
    />
  );
}
