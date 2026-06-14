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
    line: "1호선",
    value: 30,
  },
  {
    line: "2호선",
    value: 45,
  },
  {
    line: "3호선",
    value: 52,
  },
  {
    line: "4호선",
    value: 70,
  },
];

export default function TransportationChart() {
  return (
    <div className="h-[240px]">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="line" />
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