import type { ApiErrorBody, ApiFetchOptions } from "@/src/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/$/,
  "",
);
const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
} as const;
const GET_CACHE_TTL_MS = 60_000;

interface ApiCacheEntry {
  expiresAt: number;
  value: unknown;
}

const getResponseCache = new Map<string, ApiCacheEntry>();
const getInFlightRequests = new Map<string, Promise<unknown>>();

function getRequestMethod(options: ApiFetchOptions): string {
  return (options.method ?? "GET").toUpperCase();
}

function shouldReuseGetResponse(
  method: string,
  options: ApiFetchOptions,
  requestUrl: string,
): boolean {
  return (
    method === "GET" &&
    options.cache !== "no-store" &&
    isCacheableGetRequest(requestUrl)
  );
}

function isCacheableGetRequest(requestUrl: string): boolean {
  const pathname = getRequestPathname(requestUrl);

  return [
    "/map/",
    "/regions",
    "/search/",
    "/rankings",
    "/recommendations/",
    "/comparisons/",
    "/stations",
  ].some((prefix) => pathname.startsWith(prefix));
}

function getRequestPathname(requestUrl: string): string {
  try {
    return new URL(requestUrl).pathname;
  } catch {
    return requestUrl.split("?")[0] ?? requestUrl;
  }
}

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
  const method = getRequestMethod(fetchOptions);
  const shouldReuseResponse = shouldReuseGetResponse(
    method,
    fetchOptions,
    requestUrl,
  );
  const cacheKey = `${method}:${requestUrl}`;

  if (shouldReuseResponse) {
    const cachedResponse = getResponseCache.get(cacheKey);

    if (cachedResponse && cachedResponse.expiresAt > Date.now()) {
      return cachedResponse.value as TResponse;
    }

    const inFlightRequest = getInFlightRequests.get(cacheKey);

    if (inFlightRequest) {
      return inFlightRequest as Promise<TResponse>;
    }
  }

  const requestBody =
    body && typeof body === "object" && !(body instanceof FormData)
      ? JSON.stringify(body)
      : body;
  const requestPromise = fetch(requestUrl, {
    ...fetchOptions,
    body: requestBody,
    headers: {
      ...DEFAULT_HEADERS,
      ...headers,
    },
  })
    .then(async (response) => {
      if (!response.ok) {
        throw await createApiError(response);
      }

      const responseData = (await response.json()) as TResponse;

      if (shouldReuseResponse) {
        getResponseCache.set(cacheKey, {
          expiresAt: Date.now() + GET_CACHE_TTL_MS,
          value: responseData,
        });
      }

      return responseData;
    })
    .finally(() => {
      if (shouldReuseResponse) {
        getInFlightRequests.delete(cacheKey);
      }
    });

  if (shouldReuseResponse) {
    getInFlightRequests.set(cacheKey, requestPromise);
  }

  return requestPromise;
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

    return new ApiError(message, response.status, data.error?.code);
  } catch {
    return new ApiError(fallbackMessage, response.status);
  }
}
