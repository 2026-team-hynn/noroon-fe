"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import MenuBar from "@/components/common/MenuBar";
import IcBack from "@/src/assets/icon/ic_back.svg";
import { ROUTES } from "@/src/lib/routes";

/**
 * @component CustomLoadingView
 *
 * @returns {JSX.Element} - 맞춤 동네를 계산하는 로딩 화면입니다.
 * @author 송은지
 */
export default function CustomLoadingView() {
  const router = useRouter();

  useEffect(() => {
    const resultTimer = window.setTimeout(() => {
      router.replace(ROUTES.customResults);
    }, 5000);

    return () => window.clearTimeout(resultTimer);
  }, [router]);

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
        <LoadingContent mobile />
      </div>

      <div className="hidden h-dvh desktop:flex">
        <MenuBar activeItem="recommend" className="h-full" />
        <LoadingContent />
      </div>
    </main>
  );
}

interface LoadingContentProps {
  mobile?: boolean;
}

function LoadingContent({ mobile = false }: LoadingContentProps) {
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
          딱 맞는 노른자 동네를{mobile ? <br /> : " "}
          찾는 중이에요.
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
