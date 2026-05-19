import { formatErrorStack, normalizeError } from "./errors";

const isClientDev =
  typeof process !== "undefined" && process.env.NODE_ENV === "development";

/**
 * Registra erro no console do navegador com stack trace completo.
 */
export function logClientError(context: string, error: unknown): void {
  const err = normalizeError(error);
  console.error(`\n[Client Error] ${context}`);
  console.error(`Message: ${err.message}`);
  console.error("Stack trace:");
  console.error(formatErrorStack(err));
  console.error("");
}

/**
 * Registra stack trace retornado pela API (modo desenvolvimento).
 */
export function logApiErrorStack(context: string, stack?: string): void {
  if (!stack) return;

  console.error(`\n[API Error Response] ${context}`);
  console.error("Stack trace (servidor):");
  console.error(stack);
  console.error("");
}

export function shouldShowErrorStack(): boolean {
  return isClientDev;
}

export type ClientErrorState = {
  message: string;
  stack?: string;
};

export function buildClientErrorState(
  message: string,
  error?: unknown,
  apiStack?: string
): ClientErrorState {
  const state: ClientErrorState = { message };

  if (shouldShowErrorStack()) {
    if (apiStack) {
      state.stack = apiStack;
    } else if (error) {
      state.stack = formatErrorStack(error);
    }
  }

  return state;
}
