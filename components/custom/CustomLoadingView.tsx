"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import MenuBar from "@/components/common/MenuBar";
import IcBack from "@/src/assets/icon/ic_back.svg";
import { ROUTES } from "@/src/lib/routes";

interface CustomLoadingViewProps {
  activeMenuItem?: "recommend" | "compare";
  message?: string;
  mobileMessage?: string;
  redirectToResults?: boolean;
}

/**
 * @component CustomLoadingView
 *
 * @param {CustomLoadingViewProps} props - 로딩 화면의 메뉴 상태와 결과 페이지 자동 이동 여부입니다.
 * @returns {JSX.Element} - 맞춤 동네를 계산하는 로딩 화면입니다.
 * @example <CustomLoadingView message="노른자 동네를 꼼꼼히 비교 중이에요" redirectToResults={false} activeMenuItem="compare" />
 * @author 송은지
 */
export default function CustomLoadingView({
  activeMenuItem = "recommend",
  message = "딱 맞는 노른자 동네를 찾는 중이에요.",
  mobileMessage,
  redirectToResults = true,
}: CustomLoadingViewProps) {
  const router = useRouter();

  useEffect(() => {
    if (!redirectToResults) {
      return;
    }

    const resultTimer = window.setTimeout(() => {
      router.replace(ROUTES.customResults);
    }, 5000);

    return () => window.clearTimeout(resultTimer);
  }, [redirectToResults, router]);

  return (
    <main className="min-h-dvh bg-gray-800 desktop:min-w-[1024px] desktop:bg-white">
      <div className="relative flex h-dvh flex-col bg-gray-800 desktop:hidden">
        <header className="absolute inset-x-0 top-0 z-10 flex h-12 items-center px-1">
          <button
            aria-label="뒤로가기"
            className="flex h-11 w-9 items-center justify-center text-white"
            onClick={() => router.back()}
            type="button"
          >
            <IcBack
              aria-hidden="true"
              className="size-5 stroke-current"
              focusable="false"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </button>
        </header>
        <LoadingContent message={mobileMessage ?? message} mobile />
      </div>

      <div className="hidden h-dvh desktop:flex">
        <MenuBar activeItem={activeMenuItem} className="h-full" />
        <LoadingContent message={message} />
      </div>
    </main>
  );
}

interface LoadingContentProps {
  message: string;
  mobile?: boolean;
}

function LoadingContent({ message, mobile = false }: LoadingContentProps) {
  return (
    <section className="flex min-h-0 flex-1 items-center justify-center">
      <div
        aria-live="polite"
        className={`flex flex-col items-center ${mobile ? "gap-10" : "gap-5"}`}
        role="status"
      >
        <p
          className={`text-center typo-head2-m-20 ${
            mobile ? "text-pri-500" : "text-gray-600"
          }`}
        >
          {formatLoadingMessage(message, mobile)}
        </p>
        <Image
          alt=""
          aria-hidden="true"
          className="size-12 [animation:custom-loading-spin_1.25s_ease-in-out_infinite]"
          height={48}
          priority
          src="/images/custom-loading-spinner.svg"
          width={48}
        />
      </div>
    </section>
  );
}

/**
 * @function formatLoadingMessage
 *
 * @param {string} message - 로딩 화면에 표시할 문구입니다.
 * @param {boolean} mobile - 모바일 줄바꿈 적용 여부입니다.
 * @returns {React.ReactNode} - 반응형 줄바꿈이 반영된 로딩 문구입니다.
 * @example formatLoadingMessage("딱 맞는 노른자 동네를 찾는 중이에요.", true)
 * @author 목소연
 */
function formatLoadingMessage(message: string, mobile: boolean) {
  if (!mobile) {
    return message;
  }

  const lines = message.includes("\n") ? message : message.replace(" ", "\n");

  return lines.split("\n").map((line, index, lines) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 && <br />}
    </span>
  ));
}
