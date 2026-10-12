import { getComparison } from "@/src/apis/comparison";
import { getShareOrigin } from "@/src/lib/shareOrigin";
import {
  createComparisonShareImage,
  SHARE_IMAGE_SIZE,
} from "@/src/lib/shareOpenGraphImage";

export const runtime = "nodejs";
export const alt = "노른 지역 비교 결과";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ comparisonId: string }>;
}) {
  const { comparisonId } = await params;
  let regionNames: string[] = [];

  try {
    regionNames = (await getComparison(comparisonId)).regions.map(
      (region) => region.region_name,
    );
  } catch {
    // Expired or missing results use the neutral preview card.
  }

  return createComparisonShareImage(await getShareOrigin(), regionNames);
}
