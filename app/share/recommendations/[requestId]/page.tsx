import type { Metadata } from "next";

import CustomResultsView from "@/components/custom/CustomResultsView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "공유된 추천 결과 | NOROON",
};

interface SharedRecommendationPageProps {
  params: Promise<{ requestId: string }>;
}

/** Displays a saved recommendation without requiring an onboarding session. */
export default async function SharedRecommendationPage({
  params,
}: SharedRecommendationPageProps) {
  const { requestId } = await params;

  return <CustomResultsView sharedResultId={requestId} />;
}
