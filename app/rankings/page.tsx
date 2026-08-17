import { redirect } from "next/navigation";

/**
 * @component RankingsPage
 *
 * @returns {never} - 랭킹 기본 상태 확인 경로로 이동합니다.
 * @author 송은지
 */
export default function RankingsPage() {
  redirect("/rankings/default");
}
