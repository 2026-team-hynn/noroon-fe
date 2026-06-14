"use client";

import NoiseChart from "@/components/detail/charts/NoiseChart";
import SafetyChart from "@/components/detail/charts/SafetyChart";
import ConvenienceChart from "@/components/detail/charts/ConvenienceChart";
import TransportationChart from "@/components/detail/charts/TransportationChart";
import PopulationChart from "@/components/detail/charts/PopulationChart";

interface Metric {
  label: string;
  rank: string;
}

interface Props {
  title: string;
  score: number;
  description: string;
  metrics: Metric[];
  isPopulation?: boolean;
}

export default function AnalysisSection({
  title,
  score,
  description,
  metrics,
  isPopulation,
}: Props) {
  const renderChart = () => {
    if (isPopulation) {
      return <PopulationChart />;
    }

    switch (title) {
      case "소음":
        return <NoiseChart />;

      case "안전":
        return <SafetyChart />;

      case "생활편의":
        return <ConvenienceChart />;

      case "교통":
        return <TransportationChart />;

      default:
        return null;
    }
  };

  return (
    <section className="bg-white rounded-3xl p-8">
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">
          {title}
        </h2>

        <span className="text-3xl font-bold">
          {score}점
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-8">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-neutral-50 rounded-2xl p-4"
          >
            <p className="text-sm text-neutral-500">
              {metric.label}
            </p>

            <p className="mt-2 font-semibold">
              {metric.rank}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-neutral-600 leading-7">
        {description}
      </p>

      <div className="mt-10">
        {renderChart()}
      </div>
    </section>
  );
}