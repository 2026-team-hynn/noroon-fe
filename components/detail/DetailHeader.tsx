"use client";

import { Droplet, Info } from "lucide-react";

import { Neighborhood } from "@/constants/mockNeighborhoods";

interface DetailHeaderProps {
  neighborhood: Neighborhood;
}

export default function DetailHeader({
  neighborhood,
}: DetailHeaderProps) {
  return (
    <section>
      <div className="flex items-start justify-between">
        {/* 좌측 */}
        <div>
          <h1
            className="
              text-[40px]
              font-bold
              leading-none
            "
          >
            {neighborhood.name}
          </h1>

          <p
            className="
              mt-2
              text-[18px]
              text-neutral-500
            "
          >
            서울 {neighborhood.district}
          </p>
        </div>

        {/* 우측 점수 */}
        <div className="flex items-start gap-3">
          <Droplet
            size={22}
            fill="currentColor"
            className="mt-1"
          />

          <div>
            <div
              className="
                text-[34px]
                font-bold
                leading-none
              "
            >
              {neighborhood.score}점
            </div>

            <div
              className="
                mt-1
                text-sm
                text-neutral-400
              "
            >
              상위 {neighborhood.rankPercent}%
            </div>
          </div>
        </div>
      </div>

      {/* 필터 영역 */}
      <div
        className="
          mt-10
          flex
          items-center
          justify-between
        "
      >
        <div className="flex items-center gap-4">
          {/* 주거 유형 */}
          <button
            className="
              h-10
              px-4

              rounded-lg
              border

              bg-white

              text-sm
              font-medium
            "
          >
            {neighborhood.housingType} ▼
          </button>

          {/* 평균 월세 */}
          <div
            className="
              flex
              items-center
              gap-1

              text-sm
              font-medium
            "
          >
            평균 월세

            <Info
              size={14}
              className="text-neutral-400"
            />
          </div>
        </div>

        {/* 월세 표시 */}
        <div
          className="
            h-10

            px-4

            rounded-lg

            bg-neutral-100

            flex
            items-center
            gap-2
          "
        >
          <span
            className="
              text-red-500
              font-semibold
            "
          >
            +8
          </span>

          <span
            className="
              font-semibold
            "
          >
            {neighborhood.rent}만원
          </span>
        </div>
      </div>
    </section>
  );
}