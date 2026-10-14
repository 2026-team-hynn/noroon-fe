import { getRecommendation } from "@/src/apis/recommendation";
import { getShareOrigin } from "@/src/lib/shareOrigin";
import {
  createRecommendationShareImage,
  SHARE_IMAGE_SIZE,
} from "@/src/lib/shareOpenGraphImage";

export const runtime = "nodejs";
export const alt = "노른 추천 결과";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ requestId: string }>;
}) {
  const { requestId } = await params;
  let regionName: string | undefined;
  let districtName: string | undefined;
  let personaName = "바다거북";

  try {
    const result = await getRecommendation(requestId);
    regionName = result.regions[0]?.regionName;
    districtName = result.regions[0]?.districtName;
    personaName = result.summary.persona.name;
  } catch {
    // Expired or missing results use the neutral preview card.
  }

  return createRecommendationShareImage(
    await getShareOrigin(),
    regionName,
    districtName,
    personaName,
  );
}
