"use client";

import { useRouter } from "next/navigation";

import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import MenuBar from "@/components/common/MenuBar";
import { ApiError } from "@/src/lib/api";
import { ROUTES } from "@/src/lib/routes";

type ConstraintCode =
  "NO_REGION_WITHIN_HOUSING_BUDGET" | "NO_REGION_WITHIN_COMMUTE_TIME";

const ERROR_MESSAGES: Record<ConstraintCode, readonly [string, string]> = {
  NO_REGION_WITHIN_HOUSING_BUDGET: [
    "입력한 희망 주거비가 너무 낮아서",
    "지역을 추천하기 어려워요.",
  ],
  NO_REGION_WITHIN_COMMUTE_TIME: [
    "서울 지역 내에서 기준 역까지 이동하기엔",
    "입력한 시간이 너무 짧아요.",
  ],
};

/** Returns a supported recommendation constraint error, if the API sent one. */
export function getRecommendationConstraintCode(
  error: Error,
): ConstraintCode | null {
  if (!(error instanceof ApiError) || error.status !== 422) return null;

  return error.code === "NO_REGION_WITHIN_HOUSING_BUDGET" ||
    error.code === "NO_REGION_WITHIN_COMMUTE_TIME"
    ? error.code
    : null;
}

/** Full-page recommendation error for unmet housing or commute conditions. */
export default function RecommendationConstraintErrorView({
  code,
}: {
  code: ConstraintCode;
}) {
  const router = useRouter();
  const editConditions = () =>
    router.push(
      `${ROUTES.setupEdit}?next=${encodeURIComponent(ROUTES.customSettings)}`,
    );

  return (
    <main
      data-browser-theme="dark"
      className="flex min-h-dvh bg-gray-800 text-white desktop:min-w-[1024px]"
    >
      <MenuBar
        activeItem="recommend"
        className="sticky top-0 hidden h-dvh shrink-0 desktop:flex"
        theme="dark"
      />
      <div className="relative flex min-h-dvh min-w-0 flex-1 items-center justify-center px-4 py-12">
        <header className="absolute inset-x-0 top-0 flex h-12 items-center px-1 desktop:hidden">
          <BackButton className="text-white" onClick={() => router.back()} />
        </header>
        <section
          aria-live="polite"
          className="flex flex-col items-center gap-5 text-center"
        >
          <p className="typo-body1-r-15 text-white">
            {ERROR_MESSAGES[code].map((line) => (
              <span className="block" key={line}>
                {line}
              </span>
            ))}
          </p>
          <Button
            leftIcon={null}
            onClick={editConditions}
            rightIcon={null}
            size="l"
            variant="pri"
          >
            동네 조건 수정
          </Button>
        </section>
      </div>
    </main>
  );
}
