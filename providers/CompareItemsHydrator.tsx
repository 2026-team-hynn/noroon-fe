"use client";

import { useLayoutEffect, type ReactNode } from "react";

import { useCompareItems } from "@/providers/CompareItemsProvider";
import {
  getStoredSession,
  SESSION_CLEARED_EVENT,
  SESSION_STORAGE_CHANGE_EVENT,
} from "@/src/lib/session";

interface CompareItemsHydratorProps {
  children: ReactNode;
}

/**
 * @component CompareItemsHydrator
 *
 * @param {CompareItemsHydratorProps} props - 비교함 상태 복원 후 렌더링할 앱 콘텐츠입니다.
 * @returns {JSX.Element} - 공통 비교함 저장 상태를 복원하는 클라이언트 경계입니다.
 * @example <CompareItemsHydrator>{children}</CompareItemsHydrator>
 * @note localStorage 복원 후 현재 sessionStorage의 세션과 소유 ID를 대조해 세션이 사라지거나 바뀐 비교함을 비웁니다.
 * @author 목소연
 */
export default function CompareItemsHydrator({
  children,
}: CompareItemsHydratorProps) {
  useLayoutEffect(() => {
    const syncCompareItemsWithSession = () => {
      useCompareItems
        .getState()
        .syncSession(getStoredSession()?.sessionId ?? null);
    };

    const handleSessionCleared = () => {
      useCompareItems.getState().syncSession(null);
    };

    void Promise.resolve(useCompareItems.persist.rehydrate()).finally(() => {
      syncCompareItemsWithSession();
      useCompareItems.getState().setHasHydrated(true);
    });

    window.addEventListener(
      SESSION_STORAGE_CHANGE_EVENT,
      syncCompareItemsWithSession,
    );
    window.addEventListener(SESSION_CLEARED_EVENT, handleSessionCleared);

    return () => {
      window.removeEventListener(
        SESSION_STORAGE_CHANGE_EVENT,
        syncCompareItemsWithSession,
      );
      window.removeEventListener(SESSION_CLEARED_EVENT, handleSessionCleared);
    };
  }, []);

  return children;
}
