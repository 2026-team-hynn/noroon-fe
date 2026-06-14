"use client";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  ReferenceDot,
  XAxis,
} from "recharts";

interface Props {
  score: number;
}

const data = [
  { score: 50, count: 10 },
  { score: 55, count: 18 },
  { score: 60, count: 30 },
  { score: 65, count: 45 },
  { score: 70, count: 65 },
  { score: 75, count: 90 },
  { score: 80, count: 75 },
  { score: 85, count: 40 },
  { score: 90, count: 20 },
];

export default function ScoreDistributionChart({
  score,
}: Props) {
  const selected =
    data.reduce((prev, curr) =>
      Math.abs(curr.score - score) <
      Math.abs(prev.score - score)
        ? curr
        : prev
    );

  return (
    <div className="h-[160px]">
      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <AreaChart data={data}>
          <XAxis
            dataKey="score"
            tick={false}
            axisLine={false}
          />

          <Area
            dataKey="count"
            stroke="#A3A3A3"
            fill="#E5E5E5"
          />

          <ReferenceDot
            x={selected.score}
            y={selected.count}
            r={6}
            fill="#000"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}