"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMapStore } from "@/store/map.store";
import SearchBar from '@/components/common/SearchBar';
import ScoreDistributionChart from "@/components/detail/charts/ScoreDistributionChart";

export default function MapPanel() {
  const router = useRouter();

  useEffect(() => {
    const completed =
      localStorage.getItem("onboarding");

    if (!completed) {
      router.push("/onboarding");
    }
  }, [router]);

  const selected = useMapStore(
    (state) => state.selectedNeighborhood
  );

  if (!selected) {
    return (
      <aside className="w-[380px] bg-white px-6 py-8 overflow-y-auto">
        <SearchBar />
        <div className="h-[calc(100%-48px)] flex items-center justify-center">
          <p className="text-neutral-400">
            궁금하신 동네를 클릭해<br/>정보를 확인해보세요
          </p>
        </div> 
      </aside>
    );
  }

  return (
    <aside className="w-[380px] bg-white px-6 py-8 overflow-y-auto">
      <SearchBar />
      <div className="mt-6 flex justify-between">
        <div>
          <h2 className="text-4xl font-bold">
            {selected.name}
          </h2>

          <p className="mt-2 text-neutral-500">
            서울 {selected.district}
          </p>
        </div>

        <div className="text-right">
          <div className="text-3xl font-bold">
            {selected.score}점
          </div>

          <div className="text-sm text-neutral-400">
            상위 {selected.rankPercent}%
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button className="h-10 px-4 rounded-xl border">
          연립다세대
        </button>

        <div className="flex-1 bg-neutral-100 rounded-xl px-4 flex items-center justify-between">
          <span>평균 월세</span>

          <span className="font-bold">
            {selected.rent}만원
          </span>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-semibold mb-4">
          거주비 분포
        </h3>

        <ScoreDistributionChart
          score={selected.score}
        />

        <p className="text-sm text-neutral-500 mt-2">
          서울 전체 지역 대비
          상위 {selected.rankPercent}%
        </p>
      </div>

      <div className="mt-6 rounded-2xl bg-neutral-100 p-5">
        <div className="flex justify-between">
          <div className="text-sm text-neutral-500">
          근처 지하철역
        </div>
        <div className="text-sm text-neutral-500">
          {selected.subway}에서, 강남역까지
        </div>
        </div>
        <div className="mt-2 flex justify-between">
          <div>
            <div className="font-semibold">
              {selected.subway}
            </div>

            <div className="text-sm text-neutral-500">
              {selected.line}
            </div>
          </div>
          <div className="text-right">
            <div className="font-bold">
              약 {selected.commuteTime}분
            </div>
            <div className="text-sm text-neutral-500">
              소요
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-3">
        <button
          className="
            w-full
            h-14
            rounded-2xl
            bg-neutral-100
          "
        >
          비교함 담기
        </button>

        <button
          onClick={() =>
            router.push(
              `/neighborhood/${selected.id}`
            )
          }
          className="
            w-full
            h-14
            rounded-2xl
            bg-neutral-200
            font-semibold
          "
        >
          상세 분석 보기 →
        </button>
      </div>
    </aside>
  );
}