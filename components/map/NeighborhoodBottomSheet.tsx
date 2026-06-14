"use client";

import { useMapStore } from "@/store/map.store";

export default function NeighborhoodBottomSheet() {
  const {
    selectedNeighborhood,
    isBottomSheetOpen,
    closeBottomSheet,
  } = useMapStore();

  if (
    !isBottomSheetOpen ||
    !selectedNeighborhood
  )
    return null;

  return (
    <>
      <div
        className="
          fixed
          inset-0
          bg-black/20
          z-40
        "
        onClick={closeBottomSheet}
      />

      <div
        className="
          fixed
          bottom-0
          left-0
          right-0
          z-50

          bg-white
          rounded-t-[32px]

          p-8

          animate-in
          slide-in-from-bottom
        "
      >
        <div
          className="
            w-12
            h-1.5
            bg-neutral-300
            rounded-full
            mx-auto
            mb-6
          "
        />

        <div className="flex justify-between">
          <div>
            <h2 className="text-4xl font-bold">
              {selectedNeighborhood.name}
            </h2>

            <p className="text-xl mt-2">
              서울 {selectedNeighborhood.district}
            </p>
          </div>

          <div
            className="
              bg-neutral-100
              rounded-full
              px-5
              py-3

              font-bold
              text-2xl
            "
          >
            {selectedNeighborhood.score}점
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <div
            className="
              bg-neutral-100
              rounded-2xl
              p-5
              text-center
            "
          >
            평균 월세
            <div className="font-bold mt-2">
              {selectedNeighborhood.rent}만원
            </div>
          </div>

          <div
            className="
              bg-neutral-100
              rounded-2xl
              p-5
              text-center
            "
          >
            약 35분 소요
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6">
          <button
            className="
              bg-neutral-100
              rounded-2xl
              py-4
            "
          >
            비교함 담기
          </button>

          <button
            className="
              bg-indigo-600
              text-white
              rounded-2xl
              py-4
            "
          >
            상세 분석 보기 →
          </button>
        </div>
      </div>
    </>
  );
}