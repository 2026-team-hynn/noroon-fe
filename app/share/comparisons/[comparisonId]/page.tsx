import type { Metadata } from "next";

import CompareView from "@/components/compare/CompareView";
import { getComparison } from "@/src/apis/comparison";
import { createComparisonShareRoute } from "@/src/lib/routes";
import { getShareOrigin } from "@/src/lib/shareOrigin";
import {
  COMPARISON_SHARE_DESCRIPTION,
  createShareMetadata,
  getComparisonShareTitle,
} from "@/src/lib/sharePreview";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

interface SharedComparisonPageProps {
  params: Promise<{ comparisonId: string }>;
}

/** Supplies Kakao with the saved comparison's region names. */
export async function generateMetadata({
  params,
}: SharedComparisonPageProps): Promise<Metadata> {
  const { comparisonId } = await params;
  let regionNames: string[] = [];

  try {
    regionNames = (await getComparison(comparisonId)).regions.map(
      (region) => region.region_name,
    );
  } catch {
    // The page itself displays the expired/missing-result state.
  }

  return createShareMetadata(
    getComparisonShareTitle(regionNames),
    COMPARISON_SHARE_DESCRIPTION,
    createComparisonShareRoute(comparisonId),
    await getShareOrigin(),
  );
}

/** Displays a saved comparison without requiring an onboarding session. */
export default async function SharedComparisonPage({
  params,
}: SharedComparisonPageProps) {
  const { comparisonId } = await params;

  return <CompareView sharedResultId={comparisonId} />;
}
