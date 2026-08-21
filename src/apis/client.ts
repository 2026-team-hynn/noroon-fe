/**
 * 실제 서버 배포 후 recommendation/comparison API가 공유할 fetch 계약입니다.
 * Mock 모드에서는 각 도메인 API가 이 함수를 호출하지 않습니다.
 */
export interface ApiRequestOptions<TBody = unknown> extends Omit<
  RequestInit,
  "body"
> {
  body?: TBody;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<TResponse, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<TResponse> {
  // TODO: 서버 배포 후 NEXT_PUBLIC_API_BASE_URL을 설정하고 아래 fetch를 활성화합니다.
  // const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
  //   ...options,
  //   headers: { "Content-Type": "application/json", ...options.headers },
  //   body: options.body === undefined ? undefined : JSON.stringify(options.body),
  // });
  // if (!response.ok) throw new ApiError(response.statusText, response.status);
  // return (await response.json()) as TResponse;

  void path;
  void options;
  throw new ApiError("API server is not configured", 503);
}
