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
    category: "병원",
    value: 80,
  },
  {
    category: "마트",
    value: 65,
  },
  {
    category: "카페",
    value: 45,
  },
  {
    category: "문화시설",
    value: 72,
  },
];

export default function ConvenienceChart() {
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