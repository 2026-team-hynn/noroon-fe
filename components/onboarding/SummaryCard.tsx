"use client";

import { useRouter } from "next/navigation";

interface SummaryCardProps {
  deposit: string;
  rent: string;
  duration: string;
  station: string;
  commute: string;
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
      "
    >
      <span
        className="
          text-neutral-500
          text-sm
        "
      >
        {label}
      </span>

      <div
        className="
          px-4
          py-2

          rounded-xl

          bg-neutral-100

          font-medium
        "
      >
        {value}
      </div>
    </div>
  );
}

export default function SummaryCard({
  deposit,
  rent,
  duration,
  station,
  commute,
}: SummaryCardProps) {

  const router = useRouter();
  return (
    <div
      className="
        w-full
        max-w-[500px]

        mx-auto

        rounded-[32px]
        bg-white
        p-10
      "
    >
      <h2
        className="
          text-[28px]
          font-bold
          leading-snug
        "
      >
        입력하신 정보가 맞는지
        <br />
        마지막으로 확인할게요
      </h2>

      <div className="mt-10 space-y-5">
        <Row
          label="희망 이동 시간"
          value={commute}
        />

        <Row
          label="기준 지하철역"
          value={station}
        />

        <Row
          label="예상 거주 기간"
          value={duration}
        />

        <Row
          label="매달 거주비 예산"
          value={rent}
        />

        <Row
          label="보증금 예산"
          value={deposit}
        />
      </div>

      <div
        className="
          mt-14

          flex
          justify-end
          gap-3
        "
      >
        <button
          className="
            px-6
            py-3

            rounded-xl

            bg-neutral-200
          "
        >
          이전
        </button>

        <button
          onClick={() => router.push("/")}
          className="
            px-10
            py-3

            rounded-xl

            bg-black

            text-white
            font-semibold

            transition
            hover:opacity-90
          "
        >
          시작하기
        </button>
      </div>
    </div>
  );
}