import type { Metadata } from "next";

import SetupEditFlow from "@/components/setup/SetupEditFlow";
import { ROUTES } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "내 조건 수정 | NOROON",
};

interface SetupEditPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

/**
 * @component SetupEditPage
 *
 * @returns {JSX.Element} - 초기 설정에서 입력한 정보를 수정하는 페이지입니다.
 * @note 예산, 주요 방문 지역, 최대 이동 시간 조건을 다시 설정합니다.
 * @author 목소연
 */
export default async function SetupEditPage({
  searchParams,
}: SetupEditPageProps) {
  const { next } = await searchParams;
  const nextRoute = Array.isArray(next) ? next[0] : next;

  return (
    <SetupEditFlow isRecommendationFlow={nextRoute === ROUTES.customSettings} />
  );
}
