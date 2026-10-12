import type { Metadata } from "next";

import RankingsView from "@/components/rankings/RankingsView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "서울 노른자 랭킹 | NOROON",
};

/**
 * @component RankingsPage
 *
 * @returns {JSX.Element} - 기본 랭킹 화면입니다.
 * @author 목소연
 */
export default function RankingsPage() {
  return <RankingsView state="default" />;
}
