import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CompareView, {
  type CompareRegionCount,
} from "@/components/compare/CompareView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "지역 비교 | NOROON",
};

function isCompareRegionCount(value: number): value is CompareRegionCount {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

/**
 * @component CompareCountPage
 * @returns {JSX.Element} 확인할 지역 개수에 맞는 비교 화면입니다.
 * @author 송은지
 */
export default async function CompareCountPage({
  params,
}: {
  params: Promise<{ count: string }>;
}) {
  const { count } = await params;
  const regionCount = Number(count);

  if (!isCompareRegionCount(regionCount)) {
    notFound();
  }

  return <CompareView regionCount={regionCount} />;
}
