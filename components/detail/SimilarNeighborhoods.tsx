import Link from "next/link";

const similarAreas = [
  {
    id: 1,
    name: "쌍문동",
    district: "서울 강북구",
    score: 84,
    rent: 45,
    time: 37,
  },
  {
    id: 2,
    name: "미아동",
    district: "서울 강북구",
    score: 82,
    rent: 50,
    time: 34,
  },
  {
    id: 3,
    name: "번동",
    district: "서울 강북구",
    score: 85,
    rent: 47,
    time: 40,
  },
];

export default function SimilarNeighborhoods() {
  return (
    <section className="px-5 py-6">
      <h2 className="text-2xl font-bold">
        이런 동네는 어때요?
      </h2>

      <p className="mt-2 text-neutral-500">
        점수와 월세가 비슷한 동네예요.
      </p>

      <div className="mt-5 space-y-4">
        {similarAreas.map((area) => (
          <Link
            key={area.id}
            href={`/neighborhood/${area.id}`}
          >
            <div className="rounded-3xl bg-white shadow-sm p-5 transition hover:shadow-md">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-bold text-lg">
                    {area.name}
                  </h3>

                  <p className="text-sm text-neutral-500">
                    {area.district}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-indigo-600">
                    {area.score}
                  </p>

                  <p className="text-xs text-neutral-500">
                    점
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2 flex-wrap">
                <Badge>
                  월세 {area.rent}만원
                </Badge>

                <Badge>
                  강남역 {area.time}분
                </Badge>
              </div>

              <button className="mt-4 w-full rounded-xl bg-indigo-50 py-3 font-medium text-indigo-600">
                상세 보기
              </button>
            </div>
          </Link>
        ))}
      </div>

      <button className="mt-6 w-full rounded-2xl bg-indigo-600 py-4 font-semibold text-white">
        비교함 담기
      </button>
    </section>
  );
}

function Badge({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <span className="rounded-full bg-neutral-100 px-3 py-1 text-sm">
      {children}
    </span>
  );
}