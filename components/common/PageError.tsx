"use client";

import { usePathname } from "next/navigation";

import Button from "@/components/common/Button";
import MenuBar, {
  StandaloneMenuBar,
  type MenuItem,
} from "@/components/common/MenuBar";
import IcRetry from "@/src/assets/icon/ic_retry.svg";

interface PageErrorProps {
  standalone?: boolean;
  onRetry?: () => void;
  activeItem?: MenuItem;
  theme?: "light" | "dark" | "responsive";
}

/** Shared full-page error UI for route and request failures. */
export default function PageError({
  onRetry,
  activeItem,
  theme,
  standalone = false,
}: PageErrorProps) {
  const pathname = usePathname() ?? "";
  const resolvedTheme =
    theme ??
    (pathname.startsWith("/regions") ||
    pathname.startsWith("/compare") ||
    pathname.startsWith("/custom/results")
      ? "dark"
      : pathname.startsWith("/rankings")
        ? "responsive"
        : "light");
  const menuItem =
    activeItem ??
    (pathname.startsWith("/custom")
      ? "recommend"
      : pathname.startsWith("/compare")
        ? "compare"
        : pathname.startsWith("/rankings")
          ? "ranking"
          : "home");
  const colors =
    resolvedTheme === "dark"
      ? "bg-gray-800 text-white"
      : resolvedTheme === "responsive"
        ? "bg-gray-800 text-white desktop:bg-white desktop:text-black"
        : "bg-white text-black";

  const Navigation = standalone ? StandaloneMenuBar : MenuBar;

  return (
    <main
      data-error-theme={resolvedTheme}
      className={`flex min-h-dvh ${colors}`}
    >
      <Navigation
        activeItem={menuItem}
        className="sticky top-0 hidden h-dvh shrink-0 desktop:flex"
        theme={resolvedTheme === "dark" ? "dark" : "light"}
      />
      <section
        className="flex min-h-dvh min-w-0 flex-1 items-center justify-center px-4 py-10"
        aria-label="페이지 오류"
      >
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="typo-body1-r-15">이 페이지를 표시할 수 없어요</p>
          <Button
            size="l"
            variant="pri"
            style={{ borderWidth: 0 }}
            leftIcon={
              <IcRetry
                aria-hidden="true"
                focusable="false"
                className="shrink-0"
              />
            }
            rightIcon={null}
            onClick={onRetry ?? (() => window.location.reload())}
          >
            다시 시도
          </Button>
        </div>
      </section>
    </main>
  );
}
