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
    value: 75,
  },
  {
    category: "서울 평균",
    value: 58,
  },
];

export default function SafetyChart() {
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