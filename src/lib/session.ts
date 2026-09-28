import { apiFetch, hasApiBaseUrl } from "@/src/lib/api";
import type {
  SessionCreateResponse,
  SessionUserStatus,
  StoredSession,
} from "@/src/types/session";

const STORAGE_SESSION_KEY = "noroon:session";
export const SESSION_STORAGE_CHANGE_EVENT = "noroon:session-storage-change";
export const SESSION_CLEARED_EVENT = "noroon:session-cleared";

/**
 * @function createGuestSession
 *
 * @returns {Promise<StoredSession>} - 백엔드에서 생성한 비로그인 사용자 세션입니다.
 * @example const session = await createGuestSession()
 * @note 앱 최초 진입 시 POST /sessions를 호출해 session_id를 발급받습니다.
 * @author 목소연
 */
export async function createGuestSession(): Promise<StoredSession> {
  if (!hasApiBaseUrl()) {
    return createMockGuestSession();
  }

  const response = await apiFetch<SessionCreateResponse>("/sessions", {
    method: "POST",
    body: {},
  });

  return {
    sessionId: response.session_id,
    createdAt: response.created_at,
  };
}

/**
 * @function createMockGuestSession
 *
 * @returns {StoredSession} - API 서버 배포 전 데모 확인용 세션입니다.
 * @example const session = createMockGuestSession()
 * @note 실제 API base URL이 설정되면 사용되지 않습니다.
 * @author 목소연
 */
function createMockGuestSession(): StoredSession {
  return {
    sessionId: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
}

/**
 * @function getStoredSession
 *
 * @returns {StoredSession | null} - sessionStorage에 저장된 세션입니다.
 * @example const session = getStoredSession()
 * @note 브라우저 세션 동안만 유지하기 위해 sessionStorage를 사용합니다.
 * @author 목소연
 */
export function getStoredSession(): StoredSession | null {
  if (!canUseSessionStorage()) {
    return null;
  }

  const rawSession = window.sessionStorage.getItem(STORAGE_SESSION_KEY);

  if (!rawSession) {
    return null;
  }

  return parseStoredSession(rawSession);
}

/**
 * @function setStoredSession
 *
 * @param {StoredSession} session - 저장할 비로그인 사용자 세션입니다.
 * @returns {void}
 * @example setStoredSession(session)
 * @note session_id는 access token이 아니므로 브라우저 세션 저장소에만 보관합니다.
 * @author 목소연
 */
export function setStoredSession(session: StoredSession): void {
  if (!canUseSessionStorage()) {
    return;
  }

  window.sessionStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_STORAGE_CHANGE_EVENT));
}

/**
 * @function clearStoredSession
 *
 * @param {boolean} shouldNotify - 세션 변경 이벤트를 발생시킬지 여부입니다.
 * @returns {void}
 * @example clearStoredSession()
 * @note 세션 ID를 제거하고 비교함처럼 세션에 종속된 클라이언트 상태에 전용 삭제 이벤트를 알립니다.
 * @author 목소연
 */
export function clearStoredSession(shouldNotify = true): void {
  if (!canUseSessionStorage()) {
    return;
  }

  window.sessionStorage.removeItem(STORAGE_SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_CLEARED_EVENT));

  if (shouldNotify) {
    window.dispatchEvent(new Event(SESSION_STORAGE_CHANGE_EVENT));
  }
}

/**
 * @function getSessionUserStatus
 *
 * @param {StoredSession | null} session - 현재 저장된 세션입니다.
 * @returns {SessionUserStatus} - 초기 사용자 또는 기존 사용자 상태입니다.
 * @example getSessionUserStatus(getStoredSession())
 * @note 현재 단계에서는 session_id 존재 여부로 사용자를 구분합니다.
 * @author 목소연
 */
export function getSessionUserStatus(
  session: StoredSession | null,
): SessionUserStatus {
  return session ? "existing" : "initial";
}

/**
 * @function canUseSessionStorage
 *
 * @returns {boolean} - 현재 환경에서 sessionStorage 접근이 가능한지 여부입니다.
 * @example if (canUseSessionStorage()) { ... }
 * @note SSR 환경과 브라우저 저장소 차단 상황을 방어합니다.
 * @author 목소연
 */
function canUseSessionStorage(): boolean {
  return typeof window !== "undefined" && "sessionStorage" in window;
}

/**
 * @function parseStoredSession
 *
 * @param {string} rawSession - sessionStorage에 저장된 문자열입니다.
 * @returns {StoredSession | null} - 검증된 세션 또는 null입니다.
 * @example parseStoredSession(raw)
 * @note 손상된 저장값은 초기 사용자로 다시 처리하기 위해 null을 반환합니다.
 * @author 목소연
 */
function parseStoredSession(rawSession: string): StoredSession | null {
  try {
    const parsedSession = JSON.parse(rawSession) as Partial<StoredSession>;

    if (
      typeof parsedSession.sessionId === "string" &&
      typeof parsedSession.createdAt === "string"
    ) {
      return {
        sessionId: parsedSession.sessionId,
        createdAt: parsedSession.createdAt,
      };
    }

    return null;
  } catch {
    return null;
  }
}
