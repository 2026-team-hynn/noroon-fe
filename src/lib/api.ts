import type { ApiErrorBody, ApiFetchOptions } from "@/src/types/api";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/$/,
  "",
);
const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
} as const;

/**
 * @function apiFetch
 *
 * @param {string} path - API endpoint path입니다.
 * @param {ApiFetchOptions} options - fetch 요청 옵션입니다.
 * @returns {Promise<TResponse>} - JSON으로 파싱한 API 응답입니다.
 * @example await apiFetch<SessionCreateResponse>("/sessions", { method: "POST", body: {} })
 * @note 프로젝트의 모든 네트워크 요청은 이 함수를 경유합니다.
 * @author 목소연
 */
export async function apiFetch<TResponse>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<TResponse> {
  const { body, headers, ...fetchOptions } = options;
  const requestUrl = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
  const requestBody =
    body && typeof body === "object" && !(body instanceof FormData)
      ? JSON.stringify(body)
      : body;
  const response = await fetch(requestUrl, {
    ...fetchOptions,
    body: requestBody,
    headers: {
      ...DEFAULT_HEADERS,
      ...headers,
    },
  });

  if (!response.ok) {
    throw await createApiError(response);
  }

  return (await response.json()) as TResponse;
}

/**
 * @function hasApiBaseUrl
 *
 * @returns {boolean} - API base URL 환경변수 설정 여부입니다.
 * @example if (hasApiBaseUrl()) { ... }
 * @note 서버 배포 전에는 mock 데이터 흐름을 사용할 수 있도록 구분합니다.
 * @author 목소연
 */
export function hasApiBaseUrl(): boolean {
  return API_BASE_URL.length > 0;
}

/**
 * @function createApiError
 *
 * @param {Response} response - 실패한 fetch 응답입니다.
 * @returns {Promise<Error>} - API 에러 메시지를 포함한 Error 객체입니다.
 * @example throw await createApiError(response)
 * @note 백엔드 에러 포맷이 없을 때도 화면에서 다룰 수 있는 기본 메시지를 제공합니다.
 * @author 목소연
 */
async function createApiError(response: Response): Promise<Error> {
  const fallbackMessage = `API 요청에 실패했습니다. (${response.status})`;

  try {
    const data = (await response.json()) as Partial<ApiErrorBody>;
    const message = data.error?.message ?? fallbackMessage;

    return new Error(message);
  } catch {
    return new Error(fallbackMessage);
  }
}
