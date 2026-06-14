"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { Neighborhood } from "@/constants/mockNeighborhoods";

interface Props {
  neighborhood: Neighborhood;
}

const distributionData = [
  { rent: 20, value: 2 },
  { rent: 25, value: 5 },
  { rent: 30, value: 12 },
  { rent: 35, value: 28 },
  { rent: 40, value: 60 },
  { rent: 45, value: 95 },
  { rent: 50, value: 120 },
  { rent: 55, value: 90 },
  { rent: 60, value: 55 },
  { rent: 65, value: 22 },
  { rent: 70, value: 8 },
];

export default function RentDistribution({
  neighborhood,
}: Props) {
  return (
    <section
      className="
        bg-white
        rounded-2xl
        p-6
      "
    >
      <div className="relative h-[280px]">
        {/* 평균 월세 */}
        <div
          className="
            absolute
            top-2
            left-1/2
            -translate-x-1/2
            z-20
          "
        >
          <div
            className="
              rounded-lg
              bg-neutral-300
              px-3
              py-1

              text-xs
              text-white
            "
          >
            {neighborhood.averageRent}만원
          </div>
        </div>

        {/* 현재 지역 월세 */}
        <div
          className="
            absolute
            top-10
            left-1/2
            -translate-x-1/2
            z-20
          "
        >
          <div
            className="
              rounded-lg
              bg-neutral-800
              px-3
              py-1

              text-xs
              text-white
            "
          >
            {neighborhood.rent}만원
          </div>
        </div>

        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <AreaChart
            data={distributionData}
            margin={{
              top: 40,
              right: 20,
              left: 20,
              bottom: 30,
            }}
          >
            <CartesianGrid
              stroke="#E5E5E5"
              vertical={false}
            />

            <XAxis
              dataKey="rent"
              tick={false}
              axisLine={false}
            />

            <YAxis
              hide
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke="#666666"
              fill="#9CA3AF"
              fillOpacity={1}
            />

            <ReferenceLine
              x={50}
              stroke="#444444"
              strokeWidth={2}
            />

            <ReferenceLine
              x={52}
              stroke="#BDBDBD"
              strokeDasharray="4 4"
            />
          </AreaChart>
        </ResponsiveContainer>

        {/* 하단 라벨 */}
        <div
          className="
            absolute
            bottom-5
            left-0
            right-0

            flex
            justify-between

            text-xs
            text-neutral-400
          "
        >
          <span>상위 100%</span>
          <span>상위 0%</span>
        </div>
      </div>

      {/* 범례 */}
      <div
        className="
          mt-4

          flex
          items-center
          justify-center
          gap-5

          text-sm
        "
      >
        <div className="flex items-center gap-2">
          <div
            className="
              w-3
              h-3
              rounded-full
              bg-neutral-800
            "
          />

          <span>
            {neighborhood.name} 평균
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="
              w-3
              h-3
              rounded-full
              border
              border-neutral-400
            "
          />

          <span>
            서울시 전체 평균
          </span>
        </div>
      </div>
    </section>
  );
}