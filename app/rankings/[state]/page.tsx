import type { Metadata } from "next";
import { notFound } from "next/navigation";

import RankingsView, {
  type RankingPageState,
} from "@/components/rankings/RankingsView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "서울 노른자 랭킹 | NOROON",
};

interface RankingsStatePageProps {
  params: Promise<{ state: string }>;
}

const RANKING_PAGE_STATES: readonly RankingPageState[] = ["default", "error"];

/**
 * @component RankingsStatePage
 *
 * @param {RankingsStatePageProps} props - 확인할 랭킹 화면 상태입니다.
 * @returns {Promise<JSX.Element>} - 값이 있거나 검색 오류인 랭킹 화면입니다.
 * @author 목소연
 */
export default async function RankingsStatePage({
  params,
}: RankingsStatePageProps) {
  const { state } = await params;

  if (!RANKING_PAGE_STATES.includes(state as RankingPageState)) {
    notFound();
  }

  return <RankingsView state={state as RankingPageState} />;
}
