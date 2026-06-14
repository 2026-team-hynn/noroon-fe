import { ArrowRight } from "lucide-react";

export default function RecommendationBanner() {
  return (
    <button className="mt-4 bg-white w-full rounded-full h-16 px-6 shadow-md flex items-center justify-between">
      <span className="font-semibold">
        맞춤 추천 바로가기
      </span>

      <ArrowRight />
    </button>
  );
}