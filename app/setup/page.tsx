import type { Metadata } from "next";

import SetupFlow from "@/components/setup/SetupFlow";

export const metadata: Metadata = {
  title: "초기 설정 | NOROON",
};

/**
 * @component SetupPage
 *
 * @returns {JSX.Element} - 초기 탐색 조건을 입력하는 설정 페이지입니다.
 * @note 보증금, 월 주거비, 자주 가는 지역, 이동 시간을 순차적으로 설정합니다.
 * @author 목소연
 */
export default function SetupPage() {
  return <SetupFlow />;
}
