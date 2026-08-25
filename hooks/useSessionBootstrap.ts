"use client";

import { useCallback, useState } from "react";

import {
  createGuestSession,
  getSessionUserStatus,
  getStoredSession,
  setStoredSession,
} from "@/src/lib/session";
import type { SessionUserStatus } from "@/src/types/session";

interface SessionBootstrapResult {
  userStatus: SessionUserStatus;
}

interface UseSessionBootstrapReturn {
  isLoading: boolean;
  errorMessage: string | null;
  bootstrapSession: () => Promise<SessionBootstrapResult>;
}

/**
 * @function useSessionBootstrap
 *
 * @returns {UseSessionBootstrapReturn} - 세션 초기화 상태와 실행 함수입니다.
 * @example const { bootstrapSession } = useSessionBootstrap()
 * @note 스플래시에서 초기 사용자와 기존 사용자 라우팅 분기를 결정할 때 사용합니다.
 * @author 목소연
 */
export default function useSessionBootstrap(): UseSessionBootstrapReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const bootstrapSession =
    useCallback(async (): Promise<SessionBootstrapResult> => {
      const storedSession = getStoredSession();
      const userStatus = getSessionUserStatus(storedSession);

      if (userStatus === "existing") {
        return { userStatus };
      }

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const createdSession = await createGuestSession();

        setStoredSession(createdSession);

        return {
          userStatus: "initial",
        };
      } catch (error) {
        const nextErrorMessage =
          error instanceof Error
            ? error.message
            : "세션 생성 중 알 수 없는 오류가 발생했습니다.";

        setErrorMessage(nextErrorMessage);
        throw error;
      } finally {
        setIsLoading(false);
      }
    }, []);

  return {
    isLoading,
    errorMessage,
    bootstrapSession,
  };
}
