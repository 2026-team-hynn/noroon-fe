import type { Metadata } from "next";

import RegionDetailView from "@/components/region-detail/RegionDetailView";
import { getRegionDetailOrigin } from "@/src/lib/routes";

export const metadata: Metadata = {
  title: "지역 상세 | NOROON",
};

interface RegionDetailPageProps {
  params: Promise<{
    regionId: string;
  }>;
  searchParams: Promise<{ from?: string; tab?: string }>;
}

/**
 * @component RegionDetailPage
 *
 * @param {RegionDetailPageProps} props - 상세 조회할 지역과 진입 메뉴 파라미터입니다.
 * @returns {Promise<JSX.Element>} - 지역의 상세 분석 정보를 제공하는 페이지입니다.
 * @example <RegionDetailPage params={Promise.resolve({ regionId: "1174010700" })} />
 * @note 홈 바텀시트와 검색/랭킹의 상세 분석 진입에서 사용합니다.
 * @author 목소연
 */
export default async function RegionDetailPage({
  params,
  searchParams,
}: RegionDetailPageProps) {
  const { regionId } = await params;
  const { from, tab } = await searchParams;

  return (
    <RegionDetailView
      initialTab={tab}
      regionId={regionId}
      origin={getRegionDetailOrigin(from)}
    />
  );
}
