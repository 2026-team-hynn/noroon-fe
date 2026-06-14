"use client";

import { Info } from "lucide-react";

import { Neighborhood } from "@/constants/mockNeighborhoods";

interface Props {
  neighborhood: Neighborhood;
}

export default function SubwayInfo({
  neighborhood,
}: Props) {
  return (
    <section>
      <div className="flex justify-between">
        {/* 제목 */}
      <div className="flex items-center gap-1">
        <h3
          className="
            text-lg
            font-semibold
          "
        >
          근처 지하철역
        </h3>

        <Info
          size={16}
          className="text-neutral-400"
        />
      </div>
      {/* 노선 */}
          <div
            className="
              flex
              items-center
              gap-2

              px-4
              py-2

              rounded-xl

              bg-neutral-100
            "
          >
            <div
              className="
                w-5
                h-5

                rounded-full

                bg-blue-500

                flex
                items-center
                justify-center

                text-[11px]
                font-semibold
                text-white
              "
            >
              4
            </div>

            <span
              className="
                font-medium
              "
            >
              {neighborhood.line}
            </span>
          </div>
      </div>

      {/* 내용 */}
      <div
        className="
          mt-5

          flex
          items-start
          justify-between
        "
      >
        {/* 좌측 */}
        <div>
          <p
            className="
              text-sm
              text-neutral-500
            "
          >
            {neighborhood.name}의
          </p>

          <p
            className="
              mt-1

              text-xl
              font-semibold
            "
          >
            {neighborhood.subway}에서,
            강남까지
          </p>
        </div>

        {/* 우측 */}
        <div
          className="
            flex
            flex-col
            gap-3
            items-end
          "
        >

          {/* 소요시간 */}
          <div
            className="
              px-4
              py-2

              rounded-xl

              bg-neutral-100

              font-medium
            "
          >
            약 {neighborhood.commuteTime}분 소요
          </div>
        </div>
      </div>
    </section>
  );
}