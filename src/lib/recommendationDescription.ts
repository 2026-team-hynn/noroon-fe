/** Mobile-only breaks from the recommendation persona copy specification. */
const MOBILE_SENTENCE_LINES: Record<string, string[]> = {
  "조용한 분위기를 유지하면서도 이동이 불편하지 않은 동네를 선호해요.": [
    "조용한 분위기를 유지하면서도",
    "이동이 불편하지 않은 동네를 선호해요.",
  ],
  "소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서 편안함을 느껴요.": [
    "소란스럽지 않고 긴장을 내려놓을 수 있는 동네에서",
    "편안함을 느껴요.",
  ],
  "필요한 시설이 가까우면서도 안심하고 생활할 수 있는 동네를 선호해요.": [
    "필요한 시설이 가까우면서도",
    "안심하고 생활할 수 있는 동네를 선호해요.",
  ],
  "생활 편의시설과 교통 접근성을 빠르게 비교해 최적의 동네를 찾아요.": [
    "생활 편의시설과 교통 접근성을 빠르게 비교해",
    "최적의 동네를 찾아요.",
  ],
  "활동량이 많아 이동은 빨라야 하지만, 집에서는 충분히 쉬고 싶어요.": [
    "활동량이 많아 이동은 빨라야 하지만,",
    "집에서는 충분히 쉬고 싶어요.",
  ],
  "서두르기보다 마음 놓고 생활할 수 있는 환경을 중요하게 생각해요.": [
    "서두르기보다 마음 놓고 생활할 수 있는 환경을",
    "중요하게 생각해요.",
  ],
};

export function getRecommendationDescriptionLines(
  description: string,
  mobile = false,
): string[] {
  const sentences = description
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=\.)\s+/)
    .filter(Boolean);

  return mobile
    ? sentences.flatMap((sentence) => MOBILE_SENTENCE_LINES[sentence] ?? [sentence])
    : sentences;
}
