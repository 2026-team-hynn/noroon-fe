import type { Metadata } from "next";

import PageShell from "@/components/common/PageShell";

export const metadata: Metadata = {
  title: "내 조건 수정 | NOROON",
};

/**
 * @component SetupEditPage
 *
 * @returns {JSX.Element} - 초기 설정에서 입력한 정보를 수정하는 페이지입니다.
 * @note 예산, 주요 방문 지역, 최대 이동 시간 조건을 다시 설정합니다.
 * @author noroon-fe
 */
export default function SetupEditPage() {
  return (
    <PageShell
      description="초기 설정에서 입력했던 보증금, 월 주거비, 주요 방문 지역, 이동 시간 조건을 수정하는 화면입니다."
      eyebrow="SETUP EDIT"
      title="내 노른자 동네 조건 수정"
    />
  );
}
