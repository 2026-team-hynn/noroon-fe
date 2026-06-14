import { Info } from "lucide-react";

const categories = [
  {
    title: "소음",
    score: 70,
    description:
      "심야 민원 비율이 서울 평균 대비 낮아 야간 생활 소음은 양호하나, 교통 소음 민원은 상위권으로 간선도로 인접 구간 체감 소음에 주의해야 해요.",
  },
  {
    title: "안전",
    score: 70,
    description:
      "범죄 신고 건수가 유사 생활권 대비 높으나 CCTV 밀도와 파출소 접근성은 서울 평균을 상회해요.",
  },
  {
    title: "생활편의",
    score: 70,
    description:
      "의료·식료품 인프라는 서울 평균 이상이며 주거 중심 상권 성격이 강해요.",
  },
  {
    title: "교통",
    score: 70,
    description:
      "도보 접근성과 노선 다양성은 서울 평균 수준이나 버스 연계 의존도가 높아요.",
  },
  {
    title: "인구특성",
    score: 70,
    description:
      "중장년 가족 세대 비율이 높고 정주 성격이 강한 주거지예요.",
  },
];

export default function ScoreSection() {
  return (
    <section className="px-5 py-6">
      <div className="rounded-3xl bg-white shadow-sm p-6">
        <h1 className="text-3xl font-bold">
          수유동
        </h1>

        <p className="mt-1 text-neutral-500">
          서울 강북구
        </p>

        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-neutral-500">
              평균 월세
            </p>

            <p className="text-2xl font-bold">
              48만원
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-neutral-500">
              종합 점수
            </p>

            <p className="text-4xl font-bold text-indigo-600">
              83
            </p>
          </div>
        </div>

        <div className="mt-8">
          <p className="font-semibold">
            수유역 → 강남역
          </p>

          <p className="mt-2 text-lg">
            약 35분 소요
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {categories.map((item) => (
          <CategoryCard
            key={item.title}
            {...item}
          />
        ))}
      </div>
    </section>
  );
}

interface CategoryCardProps {
  title: string;
  score: number;
  description: string;
}

function CategoryCard({
  title,
  score,
  description,
}: CategoryCardProps) {
  return (
    <div className="rounded-3xl bg-white shadow-sm p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-lg">
            {title}
          </h3>

          <Info size={16} />
        </div>

        <span className="font-bold text-xl">
          {score}점
        </span>
      </div>

      <div className="mt-4 h-2 rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-indigo-500"
          style={{
            width: `${score}%`,
          }}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-neutral-600">
        {description}
      </p>
    </div>
  );
}