import type { Metadata } from "next";

import CustomResultsView from "@/components/custom/CustomResultsView";
import { getRecommendation } from "@/src/apis/recommendation";
import { createRecommendationShareRoute } from "@/src/lib/routes";
import { getShareOrigin } from "@/src/lib/shareOrigin";
import {
  createShareMetadata,
  getRecommendationShareTitle,
  RECOMMENDATION_SHARE_DESCRIPTION,
} from "@/src/lib/sharePreview";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

interface SharedRecommendationPageProps {
  params: Promise<{ requestId: string }>;
}

/** Supplies Kakao with the saved result's title before it renders the page. */
export async function generateMetadata({
  params,
}: SharedRecommendationPageProps): Promise<Metadata> {
  const { requestId } = await params;
  let firstRegionName: string | undefined;

  try {
    firstRegionName = (await getRecommendation(requestId)).regions[0]
      ?.regionName;
  } catch {
    // The page itself displays the expired/missing-result state.
  }

  return createShareMetadata(
    getRecommendationShareTitle(firstRegionName),
    RECOMMENDATION_SHARE_DESCRIPTION,
    createRecommendationShareRoute(requestId),
    await getShareOrigin(),
  );
}

/** Displays a saved recommendation without requiring an onboarding session. */
export default async function SharedRecommendationPage({
  params,
}: SharedRecommendationPageProps) {
  const { requestId } = await params;

  return <CustomResultsView sharedResultId={requestId} />;
}
