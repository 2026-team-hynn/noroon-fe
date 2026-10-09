"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";

import PageUnavailableView, {
  type PageUnavailableTheme,
} from "@/components/common/PageUnavailableView";
import { ROUTES } from "@/src/lib/routes";
import {
  getStoredSession,
  SESSION_STORAGE_CHANGE_EVENT,
} from "@/src/lib/session";

interface SessionRouteGuardProps {
  children: ReactNode;
}

const DARK_SESSION_ERROR_ROUTE_PREFIXES = [
  ROUTES.compare,
  ROUTES.customResults,
  "/regions/",
] as const;

const EMPTY_SUBSCRIBE = () => () => undefined;

/**
 * @component SessionRouteGuard
 *
 * @param {SessionRouteGuardProps} props - 세션이 필요한 페이지 콘텐츠입니다.
 * @returns {JSX.Element} - 세션 유무에 따라 페이지 또는 접근 불가 화면을 표시합니다.
 * @example <SessionRouteGuard>{children}</SessionRouteGuard>
 * @note 시작 페이지는 세션 생성 진입점이므로 검사 대상에서 제외합니다.
 * @author 목소연
 */
export default function SessionRouteGuard({
  children,
}: SessionRouteGuardProps) {
  const pathname = usePathname();
  const isHydrated = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const hasSession = useSyncExternalStore(
    subscribeToSessionStorage,
    getSessionStorageSnapshot,
    getServerSessionStorageSnapshot,
  );

  if (isPublicSessionRoute(pathname)) {
    return children;
  }

  if (!isHydrated) {
    return <SessionCheckPlaceholder theme={getSessionErrorTheme(pathname)} />;
  }

  if (!hasSession) {
    return (
      <PageUnavailableView
        retryRoute={ROUTES.splash}
        theme={getSessionErrorTheme(pathname)}
      />
    );
  }

  return children;
}

interface SessionCheckPlaceholderProps {
  theme: PageUnavailableTheme;
}

/**
 * @component SessionCheckPlaceholder
 *
 * @param {SessionCheckPlaceholderProps} props - 현재 경로에 대응하는 색상 테마입니다.
 * @returns {JSX.Element} - 클라이언트 세션 확인 전 화면 깜빡임을 막는 배경입니다.
 * @example <SessionCheckPlaceholder theme="dark" />
 * @author 목소연
 */
function SessionCheckPlaceholder({ theme }: SessionCheckPlaceholderProps) {
  return (
    <div
      aria-hidden="true"
      className={`min-h-dvh w-full ${theme === "dark" ? "bg-gray-800" : "bg-white"}`}
    />
  );
}

/**
 * @function isPublicSessionRoute
 *
 * @param {string} pathname - 확인할 현재 경로입니다.
 * @returns {boolean} - 세션 검사 없이 접근할 수 있는 경로인지 여부입니다.
 * @example isPublicSessionRoute("/")
 * @author 목소연
 */
function isPublicSessionRoute(pathname: string): boolean {
  return (
    pathname === ROUTES.splash ||
    /^\/share\/(?:recommendations|comparisons)\/[^/]+$/.test(pathname)
  );
}

/**
 * @function getSessionErrorTheme
 *
 * @param {string} pathname - 오류 화면 테마를 결정할 현재 경로입니다.
 * @returns {PageUnavailableTheme} - 기존 페이지 배경에 대응하는 light 또는 dark 테마입니다.
 * @example getSessionErrorTheme("/compare")
 * @author 목소연
 */
function getSessionErrorTheme(pathname: string): PageUnavailableTheme {
  return DARK_SESSION_ERROR_ROUTE_PREFIXES.some((routePrefix) =>
    pathname.startsWith(routePrefix),
  )
    ? "dark"
    : "light";
}

/**
 * @function subscribeToSessionStorage
 *
 * @param {() => void} onStoreChange - 세션 저장소 변경 시 실행할 구독 콜백입니다.
 * @returns {() => void} - 등록한 이벤트 구독을 해제하는 함수입니다.
 * @example subscribeToSessionStorage(() => {})
 * @author 목소연
 */
function subscribeToSessionStorage(onStoreChange: () => void): () => void {
  window.addEventListener(SESSION_STORAGE_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);

  return () => {
    window.removeEventListener(SESSION_STORAGE_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

/**
 * @function getSessionStorageSnapshot
 *
 * @returns {boolean} - 브라우저 저장소에 유효한 세션이 있는지 여부입니다.
 * @example getSessionStorageSnapshot()
 * @author 목소연
 */
function getSessionStorageSnapshot(): boolean {
  return Boolean(getStoredSession());
}

/**
 * @function getServerSessionStorageSnapshot
 *
 * @returns {boolean} - 서버 렌더링 환경의 기본 세션 상태입니다.
 * @example getServerSessionStorageSnapshot()
 * @author 목소연
 */
function getServerSessionStorageSnapshot(): boolean {
  return false;
}

/**
 * @function getClientHydrationSnapshot
 *
 * @returns {boolean} - 클라이언트 하이드레이션 완료 상태입니다.
 * @example getClientHydrationSnapshot()
 * @author 목소연
 */
function getClientHydrationSnapshot(): boolean {
  return true;
}

/**
 * @function getServerHydrationSnapshot
 *
 * @returns {boolean} - 서버 렌더링 중 사용하는 하이드레이션 기본 상태입니다.
 * @example getServerHydrationSnapshot()
 * @author 목소연
 */
function getServerHydrationSnapshot(): boolean {
  return false;
}
