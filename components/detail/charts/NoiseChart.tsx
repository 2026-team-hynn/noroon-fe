"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

const data = [
  {
    category: "수유동",
    value: 32,
  },
  {
    category: "서울 평균",
    value: 54,
  },
];

export default function NoiseChart() {
  return (
    <div className="h-[240px]">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="category" />
          <YAxis />
          <Bar
            dataKey="value"
            fill="#D9D9D9"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}