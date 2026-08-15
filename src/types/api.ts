export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: BodyInit | Record<string, unknown>;
}
