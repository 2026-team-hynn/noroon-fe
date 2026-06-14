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
    age: "20대",
    value: 18,
  },
  {
    age: "30대",
    value: 26,
  },
  {
    age: "40대",
    value: 24,
  },
  {
    age: "50대",
    value: 17,
  },
  {
    age: "60대+",
    value: 15,
  },
];

export default function PopulationChart() {
  return (
    <div className="h-[240px]">
      <ResponsiveContainer>
        <BarChart data={data}>
          <XAxis dataKey="age" />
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