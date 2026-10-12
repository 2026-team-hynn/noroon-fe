import type { Metadata } from "next";

export const RECOMMENDATION_SHARE_DESCRIPTION =
  "나에게 어울리는 동네와 추천 이유를 확인해보세요.";
export const COMPARISON_SHARE_DESCRIPTION =
  "노른 점수·주거비·이동시간을 한눈에 비교해보세요.";

/** Keeps long comparison names readable in Kakao's compact link preview. */
export function formatComparedRegions(regionNames: string[]): string {
  const names = regionNames.filter(Boolean);

  if (names.length === 0) return "우리 동네";
  if (names.length <= 2) return names.join("·");

  return `${names.slice(0, 2).join("·")} 외 ${names.length - 2}곳`;
}

export function getRecommendationShareTitle(regionName?: string): string {
  return regionName
    ? `내 추천 1위, ${regionName} | 노른`
    : "공유된 추천 결과 | 노른";
}

export function getComparisonShareTitle(regionNames: string[]): string {
  return regionNames.length > 0
    ? `${formatComparedRegions(regionNames)} 비교 결과 | 노른`
    : "공유된 비교 결과 | 노른";
}

export function createShareMetadata(
  title: string,
  description: string,
  path: string,
  origin: string,
): Metadata {
  const url = new URL(path, origin);
  const image = new URL(`${url.pathname}/opengraph-image`, url.origin);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "노른",
      type: "website",
      url: url.toString(),
      images: [{ url: image.toString(), width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.toString()],
    },
  };
}
