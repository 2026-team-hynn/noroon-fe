import type { Metadata } from "next";

import CustomLoadingView from "@/components/custom/CustomLoadingView";

export const metadata: Metadata = {
  title: "맞춤 동네 찾는 중 | NOROON",
};

/**
 * @component CustomLoadingPage
 *
 * @returns {JSX.Element} - 맞춤 결과 계산 중간 로딩 페이지입니다.
 * @note 설정 화면에서 결과 화면으로 넘어가는 전환 상태를 담당합니다.
 * @author 송은지
 */
export default function CustomLoadingPage() {
  return <CustomLoadingView />;
}
