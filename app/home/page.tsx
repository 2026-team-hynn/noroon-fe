import type { Metadata } from "next";

import HomeFlow from "@/components/home/HomeFlow";
import { getRegionDetailOrigin } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "홈 | NOROON",
};

/**
 * @component HomePage
 *
 * @param {{ searchParams: Promise<{ focus?: string; from?: string; region?: string }> }} props - 홈 진입 query parameter입니다.
 * @returns {JSX.Element} - 지도 중심의 메인 홈 페이지입니다.
 * @note 지도 탐색, 지역 선택, 바텀시트 진입을 담당할 화면입니다.
 * @author 목소연
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; from?: string; region?: string }>;
}) {
  const { focus, from, region } = await searchParams;

  return (
    <HomeFlow
      requestedRegionCode={region}
      regionDetailOrigin={from ? getRegionDetailOrigin(from) : undefined}
      shouldFocusRequestedRegion={focus === "region"}
    />
  );
}
