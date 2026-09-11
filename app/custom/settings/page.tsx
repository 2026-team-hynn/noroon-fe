import type { Metadata } from "next";

import CustomSettingsView from "@/components/custom/CustomSettingsView";

export const metadata: Metadata = {
  title: "맞춤 동네 설정 | NOROON",
};

/**
 * @component CustomSettingsPage
 *
 * @returns {JSX.Element} - 맞춤 동네 추천을 위한 우선순위 설정 페이지입니다.
 * @note 사용자가 중요하게 보는 지역 조건을 순위로 설정합니다.
 * @author 송은지
 */
export default function CustomSettingsPage() {
  return <CustomSettingsView />;
}
