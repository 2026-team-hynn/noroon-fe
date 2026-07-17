import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "랭킹 | NOROON",
};

/**
 * @component RankingsPage
 *
 * @returns {JSX.Element} - 조건 내 상위 지역 랭킹을 보여주는 페이지입니다.
 * @note 점수 상위 지역 카드를 노출합니다.
 * @author noroon-fe
 */
export default function RankingsPage() {
  return (
    <PageShell
      description="사용자 조건 안에서 점수가 높은 지역 목록과 주요 지표를 확인하는 화면입니다."
      eyebrow="RANKING"
      title="서울 노른자 랭킹"
    />
  );
}
