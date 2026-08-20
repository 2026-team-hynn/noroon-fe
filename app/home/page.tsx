import type { Metadata } from "next";

import HomeFlow from "@/components/home/HomeFlow";

export const metadata: Metadata = {
  title: "홈 | NOROON",
};

/**
 * @component HomePage
 *
 * @returns {JSX.Element} - 지도 중심의 메인 홈 페이지입니다.
 * @note 지도 탐색, 지역 선택, 바텀시트 진입을 담당할 화면입니다.
 * @author 목소연
 */
export default function HomePage() {
  return <HomeFlow />;
}
