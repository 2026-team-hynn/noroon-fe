"use client";

import { Scale } from "lucide-react";
import { useRouter } from "next/navigation";

export default function CompareBottomBar() {
  const router = useRouter();

  const compareCount = 2;

  return (
    <div
      className="
        fixed
        bottom-0
        left-0
        right-0

        z-50

        bg-white
      "
    >
      <div
        className="
          mx-auto
          max-w-[1200px]

          h-20

          px-8

          flex
          items-center
          justify-between
        "
      >
        {/* 왼쪽 */}
        <div className="flex items-center gap-3">
          <div
            className="
              w-10
              h-10

              rounded-full

              bg-neutral-100

              flex
              items-center
              justify-center
            "
          >
            <Scale size={18} />
          </div>

          <div>
            <div
              className="
                text-sm
                text-neutral-500
              "
            >
              비교함
            </div>

            <div
              className="
                font-semibold
              "
            >
              {compareCount}개 담김
            </div>
          </div>
        </div>

        {/* 오른쪽 */}
        <button
          onClick={() =>
            router.push("/compare")
          }
          className="
            h-12

            px-8

            rounded-xl

            bg-black
            text-white

            font-semibold

            transition

            hover:opacity-90
          "
        >
          비교하기 →
        </button>
      </div>
    </div>
  );
}