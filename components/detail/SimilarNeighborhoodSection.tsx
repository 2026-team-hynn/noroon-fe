"use client";

import Link from "next/link";

import {
  Neighborhood,
  mockNeighborhoods,
} from "@/constants/mockNeighborhoods";

interface Props {
  neighborhood: Neighborhood;
}

export default function SimilarNeighborhoodSection({
  neighborhood,
}: Props) {
  const similarNeighborhoods =
    mockNeighborhoods
      .filter(
        (item) =>
          item.id !== neighborhood.id
      )
      .slice(0, 3);

  return (
    <section>
      <h2
        className="
          text-2xl
          font-bold
        "
      >
        이런 동네는 어때요?
      </h2>

      <p
        className="
          mt-2
          text-neutral-500
        "
      >
        비슷한 점수와 생활환경을 가진
        동네입니다.
      </p>

      <div
        className="
          mt-8

          grid
          grid-cols-3
          gap-6
        "
      >
        {similarNeighborhoods.map(
          (item) => (
            <Link
              key={item.id}
              href={`/neighborhood/${item.id}`}
              className="
                group

                overflow-hidden

                rounded-3xl

                bg-white

                transition

                hover:shadow-lg
              "
            >
              {/* 이미지 */}
              <div
                className="
                  h-[180px]

                  bg-neutral-200
                "
              />

              {/* 내용 */}
              <div className="p-5">
                <div
                  className="
                    flex
                    justify-between
                    items-start
                  "
                >
                  <div>
                    <h3
                      className="
                        text-xl
                        font-bold
                      "
                    >
                      {item.name}
                    </h3>

                    <p
                      className="
                        mt-1
                        text-sm
                        text-neutral-500
                      "
                    >
                      서울 {item.district}
                    </p>
                  </div>

                  <div
                    className="
                      text-right
                    "
                  >
                    <div
                      className="
                        text-2xl
                        font-bold
                      "
                    >
                      {item.score}
                    </div>

                    <div
                      className="
                        text-xs
                        text-neutral-400
                      "
                    >
                      점
                    </div>
                  </div>
                </div>

                <div
                  className="
                    mt-5

                    flex
                    justify-between

                    text-sm
                  "
                >
                  <span
                    className="
                      text-neutral-500
                    "
                  >
                    평균 월세
                  </span>

                  <span
                    className="
                      font-semibold
                    "
                  >
                    {item.rent}만원
                  </span>
                </div>

                <div
                  className="
                    mt-3

                    flex
                    justify-between

                    text-sm
                  "
                >
                  <span
                    className="
                      text-neutral-500
                    "
                  >
                    지하철
                  </span>

                  <span
                    className="
                      font-semibold
                    "
                  >
                    {item.subway}
                  </span>
                </div>
              </div>
            </Link>
          )
        )}
      </div>
    </section>
  );
}