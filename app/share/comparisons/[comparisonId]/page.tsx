import type { Metadata } from "next";

import CompareView from "@/components/compare/CompareView";
import { RESPONSIVE_DARK_VIEWPORT } from "@/src/lib/viewport";

export const viewport = RESPONSIVE_DARK_VIEWPORT;

export const metadata: Metadata = {
  title: "공유된 비교 결과 | NOROON",
};

interface SharedComparisonPageProps {
  params: Promise<{ comparisonId: string }>;
}

/** Displays a saved comparison without requiring an onboarding session. */
export default async function SharedComparisonPage({
  params,
}: SharedComparisonPageProps) {
  const { comparisonId } = await params;

  return <CompareView sharedResultId={comparisonId} />;
}
