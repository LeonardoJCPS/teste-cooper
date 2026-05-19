import { logApiErrorStack, logClientError } from "./client-error";

type ApiErrorBody = {
  error?: unknown;
  stack?: string;
};

export type FetchApiResult<T> = {
  ok: boolean;
  status: number;
  data: T & ApiErrorBody;
};

/**
 * Wrapper de fetch que imprime stack traces de erros da API no console.
 */
export async function fetchApi<T = Record<string, unknown>>(
  url: string,
  options?: RequestInit
): Promise<FetchApiResult<T>> {
  try {
    const res = await fetch(url, options);
    let data: T & ApiErrorBody = {} as T & ApiErrorBody;

    try {
      data = await res.json();
    } catch {
      data = {} as T & ApiErrorBody;
    }

    if (!res.ok) {
      logApiErrorStack(`${options?.method ?? "GET"} ${url}`, data.stack);

      if (!data.stack) {
        logClientError(
          `${options?.method ?? "GET"} ${url} — HTTP ${res.status}`,
          new Error(
            typeof data.error === "string"
              ? data.error
              : `Requisição falhou com status ${res.status}`
          )
        );
      }
    }

    return { ok: res.ok, status: res.status, data };
  } catch (error) {
    logClientError(`${options?.method ?? "GET"} ${url}`, error);
    throw error;
  }
}
