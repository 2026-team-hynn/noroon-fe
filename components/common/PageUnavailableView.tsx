"use client";

import { useRouter } from "next/navigation";

import Button from "@/components/common/Button";
import IcRetry from "@/src/assets/icon/ic_retry.svg";

export type PageUnavailableTheme = "light" | "dark";

interface PageUnavailableViewProps {
  retryRoute: string;
  theme: PageUnavailableTheme;
}

/**
 * @component PageUnavailableView
 *
 * @param {PageUnavailableViewProps} props - 재시도 경로와 화면 색상 테마입니다.
 * @returns {JSX.Element} - 접근할 수 없는 페이지에 표시하는 공통 안내 화면입니다.
 * @example <PageUnavailableView retryRoute="/" theme="light" />
 * @note 세션 만료 화면과 404 화면에서 동일한 Figma UI를 재사용합니다.
 * @author 목소연
 */
export default function PageUnavailableView({
  retryRoute,
  theme,
}: PageUnavailableViewProps) {
  const router = useRouter();
  const isDark = theme === "dark";

  return (
    <main
      className={`flex min-h-dvh w-full items-center justify-center px-4 py-10 ${
        isDark ? "bg-gray-800 text-white" : "bg-white text-black"
      }`}
    >
      <div className="flex flex-col items-center justify-center gap-5">
        <p className="whitespace-nowrap text-center typo-body1-r-15">
          이 페이지를 표시할 수 없어요
        </p>
        <Button
          leftIcon={<IcRetry aria-hidden="true" focusable="false" />}
          onClick={() => router.replace(retryRoute)}
          rightIcon={null}
          size="l"
          variant="pri"
        >
          다시 시도
        </Button>
      </div>
    </main>
  );
}
